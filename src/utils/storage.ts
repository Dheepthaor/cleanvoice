import { Complaint } from '../types/complaint';

const STORAGE_KEY = 'cleanvoice_complaints_v1';

export function getStoredComplaints(): Complaint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading complaints from localStorage', err);
    return [];
  }
}

export function saveComplaint(complaint: Complaint): void {
  try {
    const existing = getStoredComplaints();
    const updated = [complaint, ...existing];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error saving complaint to localStorage', err);
  }
}

export function clearAllComplaints(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Error clearing complaints', err);
  }
}
