export type AktuNotice = {
  id: string;
  title: string;
  date: string | null;
  pdfUrl: string;
};

export type AktuUpdatesResult = {
  notices: AktuNotice[];
  fetchedAt: string | null;
  stale: boolean;
  error: string | null;
};

export const AKTU_HOME_URL = "https://aktu.ac.in/";

export function isNoticeNew(date: string | null, now: Date = new Date()): boolean {
  if (!date) return false;
  const published = Date.parse(date);
  const age = now.getTime() - published;
  return Number.isFinite(published) && age >= 0 && age <= 7 * 24 * 60 * 60 * 1000;
}