import React from 'react';
import { Info, Check, ShieldAlert } from 'lucide-react';

export const BrowserCompatNotice: React.FC = () => {
  return (
    <aside aria-label="Browser Compatibility Information" className="w-full max-w-4xl mx-auto my-6 p-4 rounded-xl bg-slate-100/80 border border-slate-200/80 text-left text-xs text-slate-600">
      <div className="flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-800 block mb-1">
            Browser Voice Support & Technical Details
          </span>
          <p className="leading-relaxed mb-2 text-slate-600">
            CleanVoice uses the W3C Web Speech API (<code className="px-1 py-0.5 bg-slate-200/70 rounded font-mono text-[11px]">SpeechRecognition</code> & <code className="px-1 py-0.5 bg-slate-200/70 rounded font-mono text-[11px]">SpeechSynthesis</code>).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-slate-700">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span><strong>Chrome & Edge:</strong> Full voice input & voice feedback</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span><strong>Safari:</strong> Voice output & iOS mic supported</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span><strong>Firefox:</strong> Instant automatic text fallback provided</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
