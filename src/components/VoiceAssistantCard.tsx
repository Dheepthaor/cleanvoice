import React from 'react';

import {
  Mic,
  MicOff,
  Volume2,
  Square,
  Edit3,
  Sparkles,
  LoaderCircle,
} from 'lucide-react';

import {
  WorkflowStep,
  SupportedLanguage,
  CivicCategory,
} from '../types/complaint';

import { CATEGORIES } from '../utils/complaintParser';

interface VoiceAssistantCardProps {
  step: WorkflowStep;
  language: SupportedLanguage;
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  interimTranscript: string;
  detectedCategory: CivicCategory | null;
  error: string | null;
  onStartWorkflow: () => void;
  onResumeListening: () => void;
  onStopListening: () => void;
  onOpenTextFallback: () => void;
}

export const VoiceAssistantCard: React.FC<
  VoiceAssistantCardProps
> = ({
  step,
  language,
  isListening,
  isSpeaking,
  transcript,
  interimTranscript,
  detectedCategory,
  error,
  onStartWorkflow,
  onResumeListening,
  onStopListening,
  onOpenTextFallback,
}) => {
  const isMalayalam = language === 'ml-IN';

  const isInputStep =
    step === 'LISTENING_PROBLEM' ||
    step === 'LISTENING_LOCATION';

  const hasSpeech =
    Boolean(transcript.trim()) ||
    Boolean(interimTranscript.trim());

  const getPromptMessage = () => {
    switch (step) {
      case 'IDLE':
        return isMalayalam
          ? 'പരാതി രജിസ്റ്റർ ചെയ്യാൻ താഴെയുള്ള ബട്ടൺ അമർത്തുക.'
          : 'Press the button below to start your voice complaint.';

      case 'GREETING':
        return isMalayalam
          ? 'നമസ്കാരം! നിങ്ങളുടെ പരാതി ദയവായി പറയൂ...'
          : 'Namaste! Please describe the civic problem you are facing...';

      case 'LISTENING_PROBLEM':
        return isMalayalam
          ? 'ശ്രദ്ധിക്കുന്നു... ദയവായി നിങ്ങളുടെ പ്രശ്നം പറയൂ.'
          : 'Listening... Please describe your civic problem clearly.';

      case 'ASKING_LOCATION':
        return isMalayalam
          ? 'ഈ പ്രശ്നം എവിടെയാണ്? ദയവായി സ്ഥലം വ്യക്തമാക്കൂ...'
          : 'Where is this issue located? Please mention the landmark or area.';

      case 'LISTENING_LOCATION':
        return isMalayalam
          ? 'നിങ്ങളുടെ സ്ഥലം പറയൂ.'
          : 'Please tell me the location of the problem.';

      case 'PROCESSING':
        return isMalayalam
          ? 'നിങ്ങളുടെ വിവരങ്ങൾ പരിശോധിക്കുന്നു...'
          : 'Processing your complaint...';

      default:
        return '';
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col items-center text-center relative overflow-hidden transition-all">

      {/* Background decoration */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 bg-sky-100/60 rounded-full blur-3xl pointer-events-none" />

      {/* Detected category */}
      {detectedCategory && detectedCategory !== 'other' && (
        <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200/70 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-sky-600" />

          <span>
            Detected:{' '}
            {isMalayalam
              ? CATEGORIES[detectedCategory].nameMl
              : CATEGORIES[detectedCategory].nameEn}
          </span>
        </div>
      )}

      {/* Main prompt */}
      <h2
        className={`text-xl sm:text-2xl font-bold text-slate-900 mb-2 max-w-lg ${
          isMalayalam ? 'font-malayalam' : ''
        }`}
      >
        {getPromptMessage()}
      </h2>

      <p className="text-xs sm:text-sm text-slate-500 mb-8 max-w-md">
        {step === 'IDLE'
          ? isMalayalam
            ? 'മാലിന്യം, പൈപ്പ് ചോർച്ച, തെരുവ് വിളക്ക്, റോഡ് കുഴികൾ തുടങ്ങിയ പ്രശ്നങ്ങൾ ശബ്ദത്തിലൂടെ അറിയിക്കാം.'
            : 'Report garbage piles, water pipe leaks, drainage blockages, broken streetlights, or potholes using your voice.'
          : isInputStep
            ? isMalayalam
              ? 'സംസാരിച്ചു കഴിഞ്ഞാൽ പൂർത്തിയായി ബട്ടൺ അമർത്തുക.'
              : 'Speak naturally. Press Done Speaking when you finish.'
            : step === 'PROCESSING'
              ? 'Please wait while your information is processed.'
              : ''}
      </p>

      {/* Microphone */}
      <div className="relative my-4 flex flex-col items-center justify-center">

        {isListening && (
          <div className="absolute inset-0 -m-4 rounded-full border-2 border-sky-400 animate-ripple pointer-events-none" />
        )}

        {/* Initial button */}
        {step === 'IDLE' ? (
          <button
            type="button"
            onClick={onStartWorkflow}
            className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-civic-700 via-sky-600 to-sky-400 text-white flex flex-col items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Mic className="w-10 h-10 mb-1 group-hover:scale-110 transition-transform" />

            <span className="text-[11px] font-bold uppercase">
              {isMalayalam ? 'ആരംഭിക്കുക' : 'Start Voice'}
            </span>
          </button>

        ) : isSpeaking ? (
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-sky-50 border-2 border-sky-400 text-sky-700 flex flex-col items-center justify-center shadow-md animate-pulse">
            <Volume2 className="w-10 h-10 mb-1" />

            <span className="text-[10px] font-semibold uppercase">
              {isMalayalam ? 'സംസാരിക്കുന്നു' : 'Speaking'}
            </span>
          </div>

        ) : isInputStep && isListening ? (
          <button
            type="button"
            onClick={onStopListening}
            className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-rose-600 text-white flex flex-col items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Square className="w-8 h-8 mb-1 fill-current" />

            <span className="text-[10px] font-bold uppercase">
              {isMalayalam ? 'പൂർത്തിയായി' : 'Done Speaking'}
            </span>
          </button>

        ) : isInputStep ? (
          <button
            type="button"
            onClick={onResumeListening}
            className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-civic-700 via-sky-600 to-sky-400 text-white flex flex-col items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Mic className="w-10 h-10 mb-1 group-hover:scale-110 transition-transform" />

            <span className="text-[10px] font-bold uppercase">
              {isMalayalam ? 'വീണ്ടും പറയുക' : 'Resume Mic'}
            </span>
          </button>

        ) : step === 'PROCESSING' ? (
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-sky-50 border-2 border-sky-200 text-sky-700 flex flex-col items-center justify-center">
            <LoaderCircle className="w-10 h-10 animate-spin" />

            <span className="text-[10px] font-semibold uppercase mt-1">
              Processing
            </span>
          </div>

        ) : (
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-100 border border-slate-300 text-slate-500 flex flex-col items-center justify-center">
            <MicOff className="w-8 h-8 mb-1" />

            <span className="text-[10px] font-medium uppercase">
              Waiting
            </span>
          </div>
        )}
      </div>

      {/* Transcript */}
      {(transcript || interimTranscript || isListening) && (
        <div className="w-full max-w-lg mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left">

          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase text-slate-500">
              {step === 'LISTENING_LOCATION'
                ? 'Location Input'
                : 'Speech Transcript'}
            </span>

            {isListening && (
              <span className="text-[11px] text-sky-600 font-medium animate-pulse">
                Listening...
              </span>
            )}

            {!isListening && isInputStep && hasSpeech && (
              <span className="text-[11px] text-amber-600 font-medium">
                Ready to finish
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-slate-800 leading-relaxed min-h-[40px]">
            {transcript}{' '}

            <span className="text-slate-400 italic">
              {interimTranscript}
            </span>

            {!hasSpeech && isListening && (
              <span className="text-slate-400 italic">
                Start speaking...
              </span>
            )}
          </p>
        </div>
      )}

      {/* Finish remains available after automatic browser stop */}
      {isInputStep && !isListening && hasSpeech && !isSpeaking && (
        <button
          type="button"
          onClick={onStopListening}
          className="mt-5 w-full max-w-sm px-6 py-3 rounded-xl bg-emerald-700 text-white font-bold text-sm hover:bg-emerald-800 active:scale-95 transition-all shadow-md"
        >
          {isMalayalam
            ? 'സംസാരം പൂർത്തിയാക്കുക'
            : 'Finish & Continue'}
        </button>
      )}

      {/* Error */}
      {error && (
        <div className="w-full max-w-lg mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between text-left">
          <span>{error}</span>

          <button
            type="button"
            onClick={onOpenTextFallback}
            className="ml-2 font-semibold underline text-amber-900 flex-shrink-0"
          >
            Use Text
          </button>
        </div>
      )}

      {/* Manual fallback */}
      <div className="mt-8 pt-6 border-t border-slate-100 w-full flex items-center justify-center">
        <button
          type="button"
          onClick={onOpenTextFallback}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-sky-700 transition-colors"
        >
          <Edit3 className="w-3.5 h-3.5" />

          <span>
            {isMalayalam
              ? 'ശബ്ദത്തിന് പകരം ടൈപ്പ് ചെയ്യണോ?'
              : 'Prefer to type or edit manually? Click here'}
          </span>
        </button>
      </div>

    </div>
  );
};