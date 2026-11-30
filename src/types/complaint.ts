export type SupportedLanguage = 'en-IN' | 'ml-IN';

export type CivicCategory =
  | 'garbage'
  | 'water_leakage'
  | 'drainage'
  | 'streetlights'
  | 'potholes'
  | 'other';

export interface CategoryInfo {
  id: CivicCategory;
  nameEn: string;
  nameMl: string;
  icon: string;
  color: string;
  keywordsEn: string[];
  keywordsMl: string[];
}

export type WorkflowStep =
  | 'IDLE'
  | 'GREETING'
  | 'LISTENING_PROBLEM'
  | 'PROCESSING'
  | 'ASKING_LOCATION'
  | 'LISTENING_LOCATION'
  | 'REVIEW_CONFIRMATION'
  | 'LISTENING_CONFIRMATION'
  | 'SUBMITTED';

export interface Complaint {
  id: string;
  referenceNo: string;
  category: CivicCategory;
  categoryLabelEn: string;
  categoryLabelMl: string;
  description: string;
  location: string;
  language: SupportedLanguage;
  createdAt: string;
  status: 'Registered' | 'Assigned' | 'Resolved';
}

export interface ParsedComplaintResult {
  category: CivicCategory;
  description: string;
  location: string | null;
  confidence: 'high' | 'medium' | 'low';
}