import React from 'react';

import {
  CheckCircle2,
  Volume2,
  MapPin,
  Tag,
  FileText,
  Mic,
  Edit2,
  LoaderCircle,
} from 'lucide-react';

import {
  CivicCategory,
  SupportedLanguage,
} from '../types/complaint';

import { CATEGORIES } from '../utils/complaintParser';

interface ReviewConfirmCardProps {
  category: CivicCategory;
  description: string;
  location: string;
  language: SupportedLanguage;
  isSpeaking: boolean;
  isListeningConfirmation: boolean;
  isActuallyListening: boolean;
  confirmationTranscript: string;
  onConfirm: () => void;
  onEdit: () => void;
  onReplayAudio: () => void;
  onStartVoiceConfirmation: () => void;
}

export const ReviewConfirmCard: React.FC<
  ReviewConfirmCardProps
> = ({
  category,
  description,
  location,
  language,
  isSpeaking,
  isListeningConfirmation,
  isActuallyListening,
  confirmationTranscript,
  onConfirm,
  onEdit,
  onReplayAudio,
  onStartVoiceConfirmation,
}) => {
  const isMalayalam = language === 'ml-IN';

  const categoryInfo = CATEGORIES[category] || CATEGORIES.other;

  const showVoiceRetry = !isActuallyListening && !isSpeaking;

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8 text-left transition-all">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">

        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
            {isMalayalam
              ? 'ഘട്ടം 3: സ്ഥിരീകരിക്കുക'
              : 'Step 3: Review & Confirm'}
          </span>

          <h2
            className={`text-xl sm:text-2xl font-bold text-slate-900 mt-2 ${
              isMalayalam ? 'font-malayalam' : ''
            }`}
          >
            {isMalayalam
              ? 'പരാതിയുടെ വിവരങ്ങൾ പരിശോധിക്കുക'
              : 'Verify Your Civic Grievance'}
          </h2>

          <p className="text-xs text-slate-500 mt-0.5">
            {isMalayalam
              ? 'ഈ വിവരങ്ങൾ ശരിയാണെങ്കിൽ "ശരി" എന്ന് പറയുക അല്ലെങ്കിൽ ബട്ടൺ അമർത്തുക.'
              : 'Check the details. Say Yes to confirm or use the button below.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onReplayAudio}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors self-start sm:self-center"
        >
          <Volume2
            className={`w-4 h-4 ${
              isSpeaking
                ? 'text-sky-600 animate-pulse'
                : 'text-slate-500'
            }`}
          />

          <span>
            {isSpeaking
              ? isMalayalam
                ? 'കേൾപ്പിക്കുന്നു...'
                : 'Speaking...'
              : isMalayalam
                ? 'വീണ്ടും കേൾക്കുക'
                : 'Read Aloud'}
          </span>
        </button>
      </div>

      {/* Complaint information */}
      <div className="my-6 space-y-4">

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">

          <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Tag className="w-4 h-4" />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              {isMalayalam ? 'വിഭാഗം' : 'Identified Category'}
            </span>

            <span
              className={`text-base font-bold text-slate-900 ${
                isMalayalam ? 'font-malayalam' : ''
              }`}
            >
              {isMalayalam
                ? categoryInfo.nameMl
                : categoryInfo.nameEn}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">

          <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-4 h-4" />
          </div>

          <div className="flex-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              {isMalayalam
                ? 'സ്ഥലം / ലാൻഡ്മാർക്ക്'
                : 'Reported Location'}
            </span>

            <span className="text-base font-semibold text-slate-900 block">
              {location ||
                (isMalayalam ? 'വ്യക്തമല്ല' : 'Not specified')}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">

          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0 mt-0.5">
            <FileText className="w-4 h-4" />
          </div>

          <div className="flex-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              {isMalayalam
                ? 'പരാതി വിവരണം'
                : 'Voice Description'}
            </span>

            <p className="text-sm text-slate-800 leading-relaxed font-normal mt-0.5">
              "{description}"
            </p>
          </div>
        </div>
      </div>

      {/* Voice confirmation status */}
      {isListeningConfirmation && (
        <div className="mb-6 p-4 rounded-xl bg-sky-50 border border-sky-200">

          <div className="flex items-center justify-center gap-2 text-sky-800 text-xs font-semibold">
            {isActuallyListening ? (
              <>
                <Mic className="w-4 h-4 text-sky-600 animate-bounce" />

                <span>
                  {isMalayalam
                    ? '"ശരി" അല്ലെങ്കിൽ "അല്ല" എന്ന് പറയൂ...'
                    : 'Listening for your confirmation. Say Yes or No.'}
                </span>
              </>
            ) : (
              <>
                <LoaderCircle className="w-4 h-4 text-sky-600" />

                <span>
                  {isMalayalam
                    ? 'മൈക്രോഫോൺ പ്രവർത്തിക്കുന്നില്ല.'
                    : 'Microphone is not currently listening.'}
                </span>
              </>
            )}
          </div>

          {confirmationTranscript && (
            <p className="mt-3 text-sm text-slate-700 text-center">
              <span className="font-semibold">Heard:</span>{' '}
              {confirmationTranscript}
            </p>
          )}

          {showVoiceRetry && (
            <button
              type="button"
              onClick={onStartVoiceConfirmation}
              className="mt-4 mx-auto flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 transition-colors"
            >
              <Mic className="w-4 h-4" />

              {isMalayalam
                ? 'വീണ്ടും പറയുക'
                : 'Restart Voice Confirmation'}
            </button>
          )}
        </div>
      )}

      {/* Voice confirmation option after readback or rejection */}
      {!isListeningConfirmation && showVoiceRetry && (
        <div className="mb-6 flex justify-center">
          <button
            type="button"
            onClick={onStartVoiceConfirmation}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-sky-200 text-sky-800 text-xs font-semibold hover:bg-sky-50 transition-colors"
          >
            <Mic className="w-4 h-4" />

            {isMalayalam
              ? 'ശബ്ദത്തിലൂടെ സ്ഥിരീകരിക്കുക'
              : 'Confirm Using Voice'}
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">

        <button
          type="button"
          onClick={onEdit}
          className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 active:bg-slate-100 transition-all flex items-center justify-center gap-2"
        >
          <Edit2 className="w-4 h-4 text-slate-500" />

          <span>
            {isMalayalam ? 'തിരുത്തുക' : 'Edit / Change'}
          </span>
        </button>

        <button
          type="button"
          onClick={onConfirm}
          className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-500/20 hover:from-emerald-700 hover:to-teal-700 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />

          <span>
            {isMalayalam
              ? 'സ്ഥിരീകരിച്ച് രജിസ്റ്റർ ചെയ്യുക'
              : 'Yes, Confirm & Register'}
          </span>
        </button>
      </div>
    </div>
  );
};