import { useState, useEffect, useRef, useCallback } from 'react';
import { SupportedLanguage } from '../types/complaint';

interface SpeechRecognitionHook {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => Promise<string>;
  resetTranscript: () => void;
}

export function useSpeechRecognition(
  language: SupportedLanguage = 'en-IN'
): SpeechRecognitionHook {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  const transcriptRef = useRef('');
  const interimRef = useRef('');

  const isActiveRef = useRef(false);
  const isStartingRef = useRef(false);

  const pendingStopRef = useRef<((text: string) => void) | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window ||
      'webkitSpeechRecognition' in window);

  // Initialize browser recognition.
  useEffect(() => {
    if (!isSupported) {
      setError(
        'Speech recognition is unavailable. Please use Chrome or Edge, or use text input.'
      );
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isActiveRef.current = true;
      isStartingRef.current = false;

      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event: any) => {
      let newFinalText = '';
      let newInterimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const spokenText = result[0].transcript.trim();

        if (result.isFinal) {
          if (spokenText) {
            newFinalText += `${spokenText} `;
          }
        } else {
          newInterimText += `${spokenText} `;
        }
      }

      if (newFinalText.trim()) {
        const updated = [
          transcriptRef.current,
          newFinalText.trim(),
        ]
          .filter(Boolean)
          .join(' ')
          .trim();

        transcriptRef.current = updated;
        setTranscript(updated);
      }

      interimRef.current = newInterimText.trim();
      setInterimTranscript(interimRef.current);
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);

      const messages: Record<string, string> = {
        'not-allowed':
          'Microphone permission denied. Please allow microphone access.',
        'no-speech':
          'No speech detected. Please try again.',
        network:
          'Speech recognition network error. Check your internet connection.',
        'audio-capture':
          'Microphone not found. Check your microphone connection.',
        aborted:
          'Recognition was interrupted.',
      };

      if (event.error !== 'aborted') {
        setError(
          messages[event.error] ||
            `Speech recognition error: ${event.error}`
        );
      }
    };

    recognition.onend = () => {
      isActiveRef.current = false;
      isStartingRef.current = false;

      setIsListening(false);

      // Do not promote unfinished interim speech to final text.
      // Keep it visible as a draft until the user finishes or resumes.
      setInterimTranscript(interimRef.current);

      if (pendingStopRef.current) {
        const resolve = pendingStopRef.current;
        pendingStopRef.current = null;

        const completeDraft = [
          transcriptRef.current,
          interimRef.current,
        ]
          .filter(Boolean)
          .join(' ')
          .trim();

        interimRef.current = '';
        setInterimTranscript('');

        resolve(completeDraft);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignore an already stopped recognition session.
      }

      if (pendingStopRef.current) {
        const resolve = pendingStopRef.current;

        pendingStopRef.current = null;

        resolve(
          [
            transcriptRef.current,
            interimRef.current,
          ]
            .filter(Boolean)
            .join(' ')
            .trim()
        );
      }

      isActiveRef.current = false;
      isStartingRef.current = false;
    };
  }, [language, isSupported]);

  // Start or resume recognition.
  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      setError('Speech recognition is unavailable.');
      return;
    }

    if (isActiveRef.current || isStartingRef.current) {
      return;
    }

    // Preserve the previous draft when the user explicitly resumes.
    if (interimRef.current.trim()) {
      transcriptRef.current = [
        transcriptRef.current,
        interimRef.current,
      ]
        .filter(Boolean)
        .join(' ')
        .trim();

      setTranscript(transcriptRef.current);
    }

    interimRef.current = '';
    setInterimTranscript('');
    setError(null);

    try {
      recognition.lang = language;

      isStartingRef.current = true;
      recognition.start();
    } catch (err) {
      isStartingRef.current = false;

      console.error('Recognition start failed:', err);

      setError(
        'Could not start the microphone. Please try again.'
      );
    }
  }, [language]);

  // Stop recognition and wait for its final event.
  const stopListening = useCallback((): Promise<string> => {
    const recognition = recognitionRef.current;

    if (
      !recognition ||
      (!isActiveRef.current && !isStartingRef.current)
    ) {
      return Promise.resolve(
        [
          transcriptRef.current,
          interimRef.current,
        ]
          .filter(Boolean)
          .join(' ')
          .trim()
      );
    }

    return new Promise<string>((resolve) => {
      pendingStopRef.current = resolve;

      try {
        recognition.stop();
      } catch (err) {
        console.warn('Recognition stop failed:', err);

        pendingStopRef.current = null;
        isActiveRef.current = false;
        isStartingRef.current = false;

        setIsListening(false);

        resolve(
          [
            transcriptRef.current,
            interimRef.current,
          ]
            .filter(Boolean)
            .join(' ')
            .trim()
        );
      }
    });
  }, []);

  // Reset transcript for the next workflow stage.
  const resetTranscript = useCallback(() => {
    transcriptRef.current = '';
    interimRef.current = '';

    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
