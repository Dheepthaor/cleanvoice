import React from 'react';
import { Clock, MapPin, Tag, Trash2, CheckCircle2 } from 'lucide-react';
import { Complaint, SupportedLanguage } from '../types/complaint';

interface RecentComplaintsListProps {
  complaints: Complaint[];
  language: SupportedLanguage;
  onClear: () => void;
}

export const RecentComplaintsList: React.FC<RecentComplaintsListProps> = ({
  complaints,
  language,
  onClear,
}) => {
  const isMalayalam = language === 'ml-IN';

  if (complaints.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-12 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-left">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h3 className={`text-lg font-bold text-slate-900 ${isMalayalam ? 'font-malayalam' : ''}`}>
            {isMalayalam ? 'രജിസ്റ്റർ ചെയ്ത പരാതികൾ (ലോക്കൽ സ്റ്റോറേജ്)' : 'Recent Registered Complaints (Local Prototype)'}
          </h3>
          <p className="text-xs text-slate-500">
            {isMalayalam
              ? 'ബ്രൗസറിൽ സേവ് ചെയ്ത മുൻ പരാതികൾ'
              : 'Stored in browser LocalStorage for hackathon demo evaluation'}
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-600 transition-colors"
          title="Clear local prototype history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {complaints.map((item) => (
          <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {item.referenceNo}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  {item.status}
                </span>
                <span className="text-[11px] text-slate-400">
                  {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <p className="text-sm font-semibold text-slate-900">
                {isMalayalam ? item.categoryLabelMl : item.categoryLabelEn}
              </p>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {item.location}
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-500 max-w-xs sm:text-right font-light italic truncate">
              "{item.description}"
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
