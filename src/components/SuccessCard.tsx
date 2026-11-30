import React from 'react';
import { CheckCircle, Volume2, Copy, Check, RotateCcw, ArrowRight, ShieldCheck } from 'lucide-react';
import { Complaint, SupportedLanguage } from '../types/complaint';

interface SuccessCardProps {
  complaint: Complaint;
  language: SupportedLanguage;
  isSpeaking: boolean;
  onReplayAudio: () => void;
  onReportAnother: () => void;
}

export const SuccessCard: React.FC<SuccessCardProps> = ({
  complaint,
  language,
  isSpeaking,
  onReplayAudio,
  onReportAnother,
}) => {
  const [copied, setCopied] = React.useState(false);
  const isMalayalam = language === 'ml-IN';

  const copyRefNumber = () => {
    navigator.clipboard.writeText(complaint.referenceNo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-emerald-200/80 shadow-lg shadow-emerald-500/5 p-6 sm:p-10 text-center relative overflow-hidden transition-all animate-fade-in">
      
      {/* Top Emerald Header Accent */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 to-teal-500" />

      {/* Verified Icon Badge */}
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-inner">
        <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12" />
      </div>

      <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 inline-block mb-2">
        {isMalayalam ? 'പരാതി വിജയകരമായി രജിസ്റ്റർ ചെയ്തു' : 'Complaint Successfully Registered'}
      </span>

      <h2 className={`text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2 ${isMalayalam ? 'font-malayalam' : ''}`}>
        {isMalayalam ? 'നിങ്ങളുടെ പരാതി രേഖപ്പെടുത്തിയിരിക്കുന്നു' : 'Civic Grievance Recorded'}
      </h2>

      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-6">
        {isMalayalam
          ? 'പരാതി റഫറൻസ് നമ്പർ സൂക്ഷിക്കുക. ഇത് പ്രാദേശിക അതോറിറ്റിയിലേക്ക് കൈമാറുന്നതാണ്.'
          : 'Save your reference number for tracking. This complaint has been saved locally for municipal dispatch.'}
      </p>

      {/* Prominent Reference Number Box */}
      <div className="max-w-md mx-auto p-4 sm:p-5 rounded-2xl bg-slate-50 border-2 border-dashed border-emerald-300 flex items-center justify-between mb-8">
        <div className="text-left">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
            {isMalayalam ? 'റഫറൻസ് നമ്പർ' : 'Grievance Reference No'}
          </span>
          <span className="text-xl sm:text-2xl font-mono font-bold text-emerald-800 tracking-wide">
            {complaint.referenceNo}
          </span>
        </div>

        <button
          type="button"
          onClick={copyRefNumber}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100 active:scale-95 transition-all"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-500" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Summary Card Info */}
      <div className="max-w-md mx-auto grid grid-cols-2 gap-3 text-left mb-8 text-xs">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-slate-400 font-medium block">Category</span>
          <span className="font-semibold text-slate-800 text-sm block truncate">
            {isMalayalam ? complaint.categoryLabelMl : complaint.categoryLabelEn}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-slate-400 font-medium block">Location</span>
          <span className="font-semibold text-slate-800 text-sm block truncate">
            {complaint.location}
          </span>
        </div>
      </div>

      {/* Audio Announcement Replay button */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <button
          type="button"
          onClick={onReplayAudio}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <Volume2 className={`w-4 h-4 ${isSpeaking ? 'text-emerald-600 animate-pulse' : 'text-slate-500'}`} />
          <span>{isSpeaking ? (isMalayalam ? 'കേൾപ്പിക്കുന്നു...' : 'Announcing...') : (isMalayalam ? 'റഫറൻസ് വീണ്ടും കേൾക്കുക' : 'Replay Voice Confirmation')}</span>
        </button>
      </div>

      {/* Action to report another */}
      <div className="pt-6 border-t border-slate-100 flex justify-center">
        <button
          type="button"
          onClick={onReportAnother}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 active:scale-95 transition-all shadow-md"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isMalayalam ? 'മറ്റൊരു പരാതി നൽകുക' : 'Report Another Civic Issue'}</span>
        </button>
      </div>

    </div>
  );
};
