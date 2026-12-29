/**
 * Calendar math shared by the upcoming screen, the calendar grid, and their
 * tests. Local-time only (no timezone shifts): day keys are `YYYY-MM-DD`.
 */

export const startOfMonth = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), 1);

/** First-of-month date shifted by `delta` months (year rollover safe). */
export const addMonths = (date: Date, delta: number): Date =>
  new Date(date.getFullYear(), date.getMonth() + delta, 1);

/** Local `YYYY-MM-DD` day key for a date. */
export const toDayKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/** Monday-first weekday index: Monday=0 … Saturday=5, Sunday=6. */
export const mondayIndex = (date: Date): number => {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
};