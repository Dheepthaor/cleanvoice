/**
 * Generates an official civic grievance reference ID.
 * Format: CV-<YEAR>-<RANDOM 4 DIGITS> e.g. CV-2026-4821
 */
export function generateReferenceNumber(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `CV-${year}-${randomDigits}`;
}
