import { useState, useEffect, useRef, useCallback } from 'react';
import { SupportedLanguage } from '../types/complaint';

interface SpeechSynthesisHook {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (
    text: string,
    lang?: SupportedLanguage,
    onEnd?: () => void
  ) => void;
  cancel: () => void;
}

export function useSpeechSynthesis(): SpeechSynthesisHook {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window;

  const currentUtteranceRef =
    useRef<SpeechSynthesisUtterance | null>(null);

  const generationRef = useRef(0);

  useEffect(() => {
    if (!isSupported) return;

    const updateVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };

    updateVoices();

    window.speechSynthesis.addEventListener(
      'voiceschanged',
      updateVoices
    );

    return () => {
      window.speechSynthesis.removeEventListener(
        'voiceschanged',
        updateVoices
      );

      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const cancel = useCallback(() => {
    if (!isSupported) return;

    // Invalidate callbacks belonging to previous speech.
    generationRef.current += 1;

    window.speechSynthesis.cancel();

    currentUtteranceRef.current = null;
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (
      text: string,
      lang: SupportedLanguage = 'en-IN',
      onEnd?: () => void
    ) => {
      if (!isSupported || !text.trim()) {
        onEnd?.();
        return;
      }

      // Prevent an older utterance from executing its callback.
      const currentGeneration = ++generationRef.current;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = lang;
      utterance.rate = 0.95;
      utterance.pitch = 1;

      if (voices.length > 0) {
        let bestVoice: SpeechSynthesisVoice | undefined;

        if (lang === 'en-IN') {
          bestVoice =
            voices.find(
              (voice) => voice.lang.toLowerCase() === 'en-in'
            ) ||
            voices.find((voice) =>
              voice.name.toLowerCase().includes('india')
            ) ||
            voices.find((voice) =>
              voice.lang.toLowerCase().startsWith('en')
            );
        } else if (lang === 'ml-IN') {
          bestVoice = voices.find((voice) =>
            voice.lang.toLowerCase().startsWith('ml')
          );
        }

        if (bestVoice) {
          utterance.voice = bestVoice;
        }
      }

      utterance.onstart = () => {
        if (currentGeneration === generationRef.current) {
          setIsSpeaking(true);
        }
      };

      utterance.onend = () => {
        if (currentGeneration !== generationRef.current) {
          return;
        }

        setIsSpeaking(false);
        currentUtteranceRef.current = null;

        onEnd?.();
      };

      utterance.onerror = (event) => {
        if (currentGeneration !== generationRef.current) {
          return;
        }

        setIsSpeaking(false);
        currentUtteranceRef.current = null;

        const errorType = (event as SpeechSynthesisErrorEvent).error;

        console.warn('Speech synthesis error:', errorType);

        // Intentional cancellation must not advance the workflow.
        if (
          errorType === 'canceled' ||
          errorType === 'interrupted'
        ) {
          return;
        }

        // Continue the workflow when a genuine speech error occurs.
        onEnd?.();
      };

      currentUtteranceRef.current = utterance;

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, voices]
  );

  return {
    isSupported,
    isSpeaking,
    speak,
    cancel,
  };
}
