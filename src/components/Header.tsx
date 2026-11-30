import React from 'react';
import { Mic, Volume2, Globe, ShieldCheck, AlertCircle } from 'lucide-react';
import { SupportedLanguage } from '../types/complaint';

interface HeaderProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  isSpeechSupported: boolean;
  disabled?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  isSpeechSupported,
  disabled = false,
}) => {
  return (
    <header className="w-full bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-sm backdrop-blur-md bg-white/95">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-civic-700 to-sky-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-900 tracking-tight">CleanVoice</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide bg-sky-100 text-sky-800 uppercase">
                Prototype
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Voice-First Civic Complaints for India
            </p>
          </div>
        </div>

        {/* Controls: Language toggle + Speech capability badge */}
        <div className="flex items-center gap-3">
          
          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onLanguageChange('en-IN')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                language === 'en-IN'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              English (India)
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onLanguageChange('ml-IN')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                language === 'ml-IN'
                  ? 'bg-white text-slate-900 shadow-sm font-malayalam'
                  : 'text-slate-600 hover:text-slate-900 font-malayalam'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              മലയാളം
            </button>
          </div>

          {/* Speech capability badge */}
          <div
            title={isSpeechSupported ? 'Web Speech API is available' : 'Speech recognition fallback active'}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isSpeechSupported
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {isSpeechSupported ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Voice Active</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>Text Fallback</span>
              </>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
