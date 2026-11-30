
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';

import confetti from 'canvas-confetti';

import {
  SupportedLanguage,
  WorkflowStep,
  CivicCategory,
  Complaint,
} from './types/complaint';

import {
  CATEGORIES,
  extractCategory,
  extractInitialLocation,
  checkVoiceConfirmation,
} from './utils/complaintParser';

import { generateReferenceNumber } from './utils/referenceGenerator';

import {
  getStoredComplaints,
  saveComplaint,
  clearAllComplaints,
} from './utils/storage';

import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';

import { Header } from './components/Header';
import { VoiceAssistantCard } from './components/VoiceAssistantCard';
import { ReviewConfirmCard } from './components/ReviewConfirmCard';
import { SuccessCard } from './components/SuccessCard';
import { TextFallbackModal } from './components/TextFallbackModal';
import { RecentComplaintsList } from './components/RecentComplaintsList';
import { BrowserCompatNotice } from './components/BrowserCompatNotice';

export const App: React.FC = () => {

  // -----------------------------------------------
  // APPLICATION STATE
  // -----------------------------------------------

  const [language, setLanguage] =
    useState<SupportedLanguage>('en-IN');

  const [step, setStep] = useState<WorkflowStep>('IDLE');

  const [detectedCategory, setDetectedCategory] =
    useState<CivicCategory>('garbage');

  const [complaintText, setComplaintText] = useState('');
  const [complaintLocation, setComplaintLocation] = useState('');

  const [registeredComplaint, setRegisteredComplaint] =
    useState<Complaint | null>(null);

  const [storedComplaints, setStoredComplaints] =
    useState<Complaint[]>([]);

  const [isTextModalOpen, setIsTextModalOpen] = useState(false);

  const submissionInProgressRef = useRef(false);
  const confirmationHandledRef = useRef(false);

  // -----------------------------------------------
  // SPEECH RECOGNITION
  // -----------------------------------------------

  const {
    isSupported: isSpeechRecognitionSupported,
    isListening,
    transcript,
    interimTranscript,
    error: speechError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition(language);

  // -----------------------------------------------
  // SPEECH SYNTHESIS
  // -----------------------------------------------

  const {
    isSpeaking,
    speak,
    cancel: cancelSpeech,
  } = useSpeechSynthesis();

  // -----------------------------------------------
  // LOAD STORED COMPLAINTS
  // -----------------------------------------------

  useEffect(() => {
    setStoredComplaints(getStoredComplaints());
  }, []);

  // -----------------------------------------------
  // LIVE CATEGORY DETECTION
  // -----------------------------------------------

  useEffect(() => {
    if (step !== 'LISTENING_PROBLEM') return;

    const activeText =
      `${transcript} ${interimTranscript}`.trim();

    if (activeText) {
      setDetectedCategory(extractCategory(activeText));
    }
  }, [transcript, interimTranscript, step]);

  // -----------------------------------------------
  // TRANSITION TO REVIEW
  // -----------------------------------------------

  const transitionToReview = useCallback(
    (
      category: CivicCategory,
      description: string,
      location: string
    ) => {
      setDetectedCategory(category);
      setComplaintText(description);
      setComplaintLocation(location);

      confirmationHandledRef.current = false;

      resetTranscript();

      setStep('REVIEW_CONFIRMATION');

      const isMl = language === 'ml-IN';

      const categoryName = isMl
        ? CATEGORIES[category].nameMl
        : CATEGORIES[category].nameEn;

      const readback = isMl
        ? `${categoryName}, ${location} എന്ന സ്ഥലത്ത് രേഖപ്പെടുത്തി. ഇത് രജിസ്റ്റർ ചെയ്യട്ടെ? ശരി എന്ന് പറയൂ.`
        : `I recorded a ${categoryName} issue at ${location}. Should I register this complaint? Please say Yes to confirm or No to cancel.`;

      speak(readback, language, () => {
        resetTranscript();

        setStep('LISTENING_CONFIRMATION');

        startListening();
      });
    },
    [language, speak, resetTranscript, startListening]
  );

  // -----------------------------------------------
  // FINAL COMPLAINT REGISTRATION
  // -----------------------------------------------

  const handleFinalSubmission = useCallback(async () => {
    if (submissionInProgressRef.current) return;

    submissionInProgressRef.current = true;

    setStep('PROCESSING');

    cancelSpeech();

    await stopListening();

    const referenceNumber = generateReferenceNumber();

    const isMl = language === 'ml-IN';

    const categoryInfo =
      CATEGORIES[detectedCategory] || CATEGORIES.other;

    const newComplaint: Complaint = {
      id: Date.now().toString(),
      referenceNo: referenceNumber,
      category: detectedCategory,
      categoryLabelEn: categoryInfo.nameEn,
      categoryLabelMl: categoryInfo.nameMl,
      description: complaintText,
      location: complaintLocation,
      language,
      createdAt: new Date().toISOString(),
      status: 'Registered',
    };

    try {
      saveComplaint(newComplaint);

      setStoredComplaints(getStoredComplaints());

      setRegisteredComplaint(newComplaint);

      setStep('SUBMITTED');
    } catch (error) {
      console.error('Complaint registration failed:', error);

      submissionInProgressRef.current = false;

      setStep('REVIEW_CONFIRMATION');

      speak(
        isMl
          ? 'നിങ്ങളുടെ പരാതി സംരക്ഷിക്കാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.'
          : 'We could not save your complaint. Please try again.',
        language
      );

      return;
    }

    // Success animation.
    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#0284c7', '#059669', '#f59e0b'],
      });
    } catch {
      // Animation is optional.
    }

    // Spoken registration confirmation.
    const announcement = isMl
      ? `നിങ്ങളുടെ പരാതി വിജയകരമായി രജിസ്റ്റർ ചെയ്തിരിക്കുന്നു. റഫറൻസ് നമ്പർ ${referenceNumber} ആണ്.`
      : `Your complaint has been successfully registered. Your reference number is ${referenceNumber}.`;

    speak(announcement, language);

  }, [
    cancelSpeech,
    stopListening,
    language,
    detectedCategory,
    complaintText,
    complaintLocation,
    speak,
  ]);

  // -----------------------------------------------
  // AUTOMATIC VOICE CONFIRMATION
  // -----------------------------------------------

  useEffect(() => {
    if (step !== 'LISTENING_CONFIRMATION') return;

    if (confirmationHandledRef.current) return;

    // Read both completed and interim speech.
    const spokenResponse = [
      transcript,
      interimTranscript,
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    if (!spokenResponse) return;

    const detectedDecision =
      checkVoiceConfirmation(spokenResponse);

    // Continue listening if the response is unclear.
    if (detectedDecision === 'unclear') return;

    // If the response is only interim speech,
    // wait for the browser to finish recognition.
    const finalDecision =
      checkVoiceConfirmation(transcript);

    if (finalDecision === 'unclear' && isListening) {
      return;
    }

    // Prevent duplicate processing.
    confirmationHandledRef.current = true;

    const processConfirmation = async () => {

      // Wait for the final recognition result.
      const finalResponse = await stopListening();

      const verifiedDecision =
        checkVoiceConfirmation(finalResponse);

      // Prefer the completed transcript.
      // Use the detected result if final text is unavailable.
      const decision =
        verifiedDecision !== 'unclear'
          ? verifiedDecision
          : detectedDecision;

      if (decision === 'yes') {
        await handleFinalSubmission();
        return;
      }

      if (decision === 'no') {
        resetTranscript();

        setStep('REVIEW_CONFIRMATION');

        speak(
          language === 'ml-IN'
            ? 'ശരി. നിങ്ങളുടെ പരാതി രജിസ്റ്റർ ചെയ്തിട്ടില്ല. വിവരങ്ങൾ തിരുത്താം.'
            : 'Okay. Your complaint has not been registered. You can edit your details or review them again.',
          language
        );

        return;
      }

      // Unclear response: allow another attempt.
      confirmationHandledRef.current = false;

      speak(
        language === 'ml-IN'
          ? 'ദയവായി ശരി അല്ലെങ്കിൽ അല്ല എന്ന് പറയൂ.'
          : 'Sorry, I did not understand. Please say Yes or No.',
        language,
        () => {
          resetTranscript();

          setStep('LISTENING_CONFIRMATION');

          startListening();
        }
      );
    };

    void processConfirmation();

  }, [
    step,
    transcript,
    interimTranscript,
    isListening,
    stopListening,
    handleFinalSubmission,
    resetTranscript,
    speak,
    language,
    startListening,
  ]);

  // -----------------------------------------------
  // START VOICE WORKFLOW
  // -----------------------------------------------

  const handleStartWorkflow = () => {
    submissionInProgressRef.current = false;
    confirmationHandledRef.current = false;

    resetTranscript();

    setComplaintText('');
    setComplaintLocation('');
    setDetectedCategory('garbage');

    setRegisteredComplaint(null);

    setStep('GREETING');

    const greeting =
      language === 'ml-IN'
        ? 'നമസ്കാരം! ക്ലീൻ വോയ്സിലേക്ക് സ്വാഗതം. നിങ്ങളുടെ പരാതിയും സ്ഥലവും ദയവായി പറയൂ.'
        : 'Namaste! Welcome to CleanVoice. Please describe the civic problem you are facing and where it is happening.';

    speak(greeting, language, () => {
      resetTranscript();

      setStep('LISTENING_PROBLEM');

      startListening();
    });
  };

  // -----------------------------------------------
  // PROCESS ORIGINAL COMPLAINT
  // -----------------------------------------------

  const handleStopListeningProblem = async () => {
    if (step !== 'LISTENING_PROBLEM') return;

    setStep('PROCESSING');

    const finalProblem = (await stopListening()).trim();

    if (!finalProblem) {
      const retryMessage =
        language === 'ml-IN'
          ? 'നിങ്ങളുടെ ശബ്ദം വ്യക്തമായി കേൾക്കാനായില്ല. ദയവായി വീണ്ടും പറയൂ.'
          : 'I could not hear your complaint clearly. Please try again.';

      speak(retryMessage, language, () => {
        resetTranscript();

        setStep('LISTENING_PROBLEM');

        startListening();
      });

      return;
    }

    const category = extractCategory(finalProblem);

    const extractedLocation =
      extractInitialLocation(finalProblem);

    setDetectedCategory(category);
    setComplaintText(finalProblem);

    if (extractedLocation) {
      setComplaintLocation(extractedLocation);

      transitionToReview(
        category,
        finalProblem,
        extractedLocation
      );

      return;
    }

    setStep('ASKING_LOCATION');

    const locationPrompt =
      language === 'ml-IN'
        ? 'ഈ പ്രശ്നം എവിടെയാണ്? ദയവായി സ്ഥലമോ ലാൻഡ്മാർക്കോ പറയൂ.'
        : 'Where is this problem located? Please tell me the area, road, or nearby landmark.';

    speak(locationPrompt, language, () => {
      resetTranscript();

      setStep('LISTENING_LOCATION');

      startListening();
    });
  };

  // -----------------------------------------------
  // PROCESS LOCATION
  // -----------------------------------------------

  const handleStopListeningLocation = async () => {
    if (step !== 'LISTENING_LOCATION') return;

    setStep('PROCESSING');

    const finalLocation = (await stopListening())
      .trim()
      .replace(/[.!?,;:]+$/, '');

    if (!finalLocation) {
      const retryMessage =
        language === 'ml-IN'
          ? 'സ്ഥലം വ്യക്തമായി കേൾക്കാനായില്ല. ദയവായി വീണ്ടും പറയൂ.'
          : 'I could not identify the location. Please say the area or landmark again.';

      speak(retryMessage, language, () => {
        resetTranscript();

        setStep('LISTENING_LOCATION');

        startListening();
      });

      return;
    }

    setComplaintLocation(finalLocation);

    transitionToReview(
      detectedCategory,
      complaintText,
      finalLocation
    );
  };

  // -----------------------------------------------
  // RESTART VOICE CONFIRMATION
  // -----------------------------------------------

  const handleStartVoiceConfirmation = () => {
    confirmationHandledRef.current = false;

    resetTranscript();

    setStep('LISTENING_CONFIRMATION');

    startListening();
  };

  // -----------------------------------------------
  // REPLAY REVIEW AUDIO
  // -----------------------------------------------

  const handleReplayReviewAudio = async () => {
    cancelSpeech();

    await stopListening();

    transitionToReview(
      detectedCategory,
      complaintText,
      complaintLocation
    );
  };

  // -----------------------------------------------
  // REPLAY SUCCESS ANNOUNCEMENT
  // -----------------------------------------------

  const handleReplaySuccessAudio = () => {
    if (!registeredComplaint) return;

    const announcement =
      language === 'ml-IN'
        ? `നിങ്ങളുടെ പരാതി വിജയകരമായി രജിസ്റ്റർ ചെയ്തിരിക്കുന്നു. റഫറൻസ് നമ്പർ ${registeredComplaint.referenceNo} ആണ്.`
        : `Your complaint has been successfully registered. Your reference number is ${registeredComplaint.referenceNo}.`;

    speak(announcement, language);
  };

  // -----------------------------------------------
  // OPEN MANUAL INPUT
  // -----------------------------------------------

  const handleOpenTextFallback = async () => {
    cancelSpeech();

    const currentStep = step;

    const finalText = await stopListening();

    if (currentStep === 'LISTENING_PROBLEM' && finalText) {
      setComplaintText(finalText);
    }

    if (currentStep === 'LISTENING_LOCATION' && finalText) {
      setComplaintLocation(finalText);
    }

    if (currentStep === 'LISTENING_CONFIRMATION') {
      resetTranscript();

      setStep('REVIEW_CONFIRMATION');
    }

    setIsTextModalOpen(true);
  };

  // -----------------------------------------------
  // SUBMIT MANUAL INPUT
  // -----------------------------------------------

  const handleManualFallbackSubmit = async (
    category: CivicCategory,
    location: string,
    description: string
  ) => {
    cancelSpeech();

    await stopListening();

    resetTranscript();

    setDetectedCategory(category);
    setComplaintLocation(location);
    setComplaintText(description);

    setIsTextModalOpen(false);

    transitionToReview(category, description, location);
  };

  // -----------------------------------------------
  // RESET WORKFLOW
  // -----------------------------------------------

  const handleResetWorkflow = () => {
    submissionInProgressRef.current = false;
    confirmationHandledRef.current = false;

    cancelSpeech();

    void stopListening();

    resetTranscript();

    setStep('IDLE');

    setComplaintText('');
    setComplaintLocation('');
    setDetectedCategory('garbage');

    setRegisteredComplaint(null);
    setIsTextModalOpen(false);
  };

  // -----------------------------------------------
  // CLEAR COMPLAINT HISTORY
  // -----------------------------------------------

  const handleClearHistory = () => {
    clearAllComplaints();
    setStoredComplaints([]);
  };

  // -----------------------------------------------
  // APPLICATION RENDER
  // -----------------------------------------------

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">

      <Header
        language={language}
        onLanguageChange={(newLanguage) => {
          cancelSpeech();
          setLanguage(newLanguage);
        }}
        isSpeechSupported={isSpeechRecognitionSupported}
        disabled={step !== 'IDLE' && step !== 'SUBMITTED'}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col items-center">

        <div className="w-full text-center mb-8">

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/80 text-slate-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>CleanVoice India Prototype</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Report Civic Issues With Your Voice
          </h1>

          <p className="text-sm sm:text-base text-slate-500 max-w-xl mx-auto mt-2">
            Speak in Indian English or Malayalam. CleanVoice helps identify your civic complaint and its location through voice interaction.
          </p>

        </div>

        <div className="w-full max-w-2xl">

          {step === 'SUBMITTED' && registeredComplaint ? (

            <SuccessCard
              complaint={registeredComplaint}
              language={language}
              isSpeaking={isSpeaking}
              onReplayAudio={handleReplaySuccessAudio}
              onReportAnother={handleResetWorkflow}
            />

          ) : (
            step === 'REVIEW_CONFIRMATION' ||
            step === 'LISTENING_CONFIRMATION'
          ) ? (

            <ReviewConfirmCard
              category={detectedCategory}
              description={complaintText}
              location={complaintLocation}
              language={language}
              isSpeaking={isSpeaking}
              isListeningConfirmation={
                step === 'LISTENING_CONFIRMATION'
              }
              isActuallyListening={isListening}
              confirmationTranscript={transcript}
              onConfirm={handleFinalSubmission}
              onEdit={handleOpenTextFallback}
              onReplayAudio={handleReplayReviewAudio}
              onStartVoiceConfirmation={
                handleStartVoiceConfirmation
              }
            />

          ) : (

            <VoiceAssistantCard
              step={step}
              language={language}
              isListening={isListening}
              isSpeaking={isSpeaking}
              transcript={transcript}
              interimTranscript={interimTranscript}
              detectedCategory={
                step === 'LISTENING_PROBLEM'
                  ? detectedCategory
                  : null
              }
              error={speechError}
              onStartWorkflow={handleStartWorkflow}
              onResumeListening={startListening}
              onStopListening={() => {
                if (step === 'LISTENING_PROBLEM') {
                  void handleStopListeningProblem();
                }

                if (step === 'LISTENING_LOCATION') {
                  void handleStopListeningLocation();
                }
              }}
              onOpenTextFallback={handleOpenTextFallback}
            />

          )}

        </div>

        <BrowserCompatNotice />

        <RecentComplaintsList
          complaints={storedComplaints}
          language={language}
          onClear={handleClearHistory}
        />

      </main>

      <TextFallbackModal
        isOpen={isTextModalOpen}
        language={language}
        initialCategory={detectedCategory}
        initialLocation={complaintLocation}
        initialDescription={complaintText || transcript}
        onClose={() => setIsTextModalOpen(false)}
        onSubmit={handleManualFallbackSubmit}
      />

      <footer className="w-full py-6 border-t border-slate-200/80 text-center text-xs text-slate-400">
        <p>
          CleanVoice — Hackathon Prototype · Browser-Native Speech Recognition & Synthesis · Indian Civic Redressal
        </p>
      </footer>

    </div>
  );
};

export default App;

