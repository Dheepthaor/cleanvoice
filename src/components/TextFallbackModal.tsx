import React, { useState } from 'react';
import { X, Check, Tag, MapPin, FileText } from 'lucide-react';
import { CivicCategory, SupportedLanguage } from '../types/complaint';
import { CATEGORIES } from '../utils/complaintParser';

interface TextFallbackModalProps {
  isOpen: boolean;
  language: SupportedLanguage;
  initialCategory: CivicCategory;
  initialLocation: string;
  initialDescription: string;
  onClose: () => void;
  onSubmit: (category: CivicCategory, location: string, description: string) => void;
}

export const TextFallbackModal: React.FC<TextFallbackModalProps> = ({
  isOpen,
  language,
  initialCategory,
  initialLocation,
  initialDescription,
  onClose,
  onSubmit,
}) => {
  const isMalayalam = language === 'ml-IN';
  const [category, setCategory] = useState<CivicCategory>(initialCategory || 'garbage');
  const [location, setLocation] = useState(initialLocation || '');
  const [description, setDescription] = useState(initialDescription || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSubmit(category, location.trim(), description.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className={`text-lg font-bold text-slate-900 ${isMalayalam ? 'font-malayalam' : ''}`}>
              {isMalayalam ? 'പരാതി വിവരങ്ങൾ രേഖപ്പെടുത്തുക' : 'Manual Text Fallback'}
            </h3>
            <p className="text-xs text-slate-500">
              {isMalayalam ? 'ശബ്ദത്തിന് പകരമായി നേരിട്ട് ടൈപ്പ് ചെയ്യുക' : 'Type or edit your grievance details directly'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          
          {/* Category */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-sky-600" />
              <span>{isMalayalam ? 'പരാതി വിഭാഗം' : 'Complaint Category'}</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CivicCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              {(Object.keys(CATEGORIES) as CivicCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {isMalayalam ? CATEGORIES[cat].nameMl : CATEGORIES[cat].nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              <span>{isMalayalam ? 'സ്ഥലം / ലാൻഡ്മാർക്ക്' : 'Location or Landmark'} *</span>
            </label>
            <input
              type="text"
              required
              placeholder={isMalayalam ? 'ഉദാ: കലൂർ സ്റ്റേഡിയം റോഡ്, ജംഗ്ഷന് അടുത്ത്' : 'e.g. Near Market Road Junction, Ward 14'}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm placeholder:text-slate-400 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-amber-600" />
              <span>{isMalayalam ? 'പരാതി വിവരണം' : 'Grievance Description'} *</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder={isMalayalam ? 'പ്രശ്നം വിശദീകരിക്കുക...' : 'Describe the problem clearly...'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm placeholder:text-slate-400 focus:ring-2 focus:ring-sky-500 focus:outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 shadow-sm flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{isMalayalam ? 'വിവരങ്ങൾ ഉപയോഗിക്കുക' : 'Save & Continue'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
