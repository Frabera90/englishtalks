/** Remembers the level test on this device (12 Dec 2026), so a returning visitor finds their result
 *  instead of starting over, and the home page can greet them. Client-only, never sent anywhere. */
export type SavedTest = { answers: Record<string, number>; self?: number; stuck?: number; big: string; at: number; sent?: boolean };
const KEY = "et-test";
const MAX_AGE = 30 * 86_400_000;

export function loadTest(): SavedTest | null {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) || "null") as SavedTest | null;
    return t && Date.now() - t.at < MAX_AGE ? t : null;
  } catch { return null; }
}
export function saveTest(t: SavedTest) { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch {} }
export function markSent() { const t = loadTest(); if (t) saveTest({ ...t, sent: true }); }
export function forgetTest() { try { localStorage.removeItem(KEY); } catch {} }
