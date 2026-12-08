// The typing engine. Pure functions only, so it is easy to test and reuse.
//
// Rules (accuracy before speed, suited to grades 3-5):
// - A wrong key does not move the cursor. The student must press the right key.
// - Every key press counts toward accuracy; a wrong press counts as one error.
// - The clock starts on the first key press and stops on the last correct one.

export interface TypingState {
  text: string;
  index: number; // position of the next character to type
  keystrokes: number;
  errors: number;
  errorsByChar: Record<string, number>; // keyed by the character that was expected
  mistakeAt: number[]; // positions where at least one mistake happened
  lastWrong: string | null; // the wrong key just pressed, cleared on a correct press
  startedAt: number | null;
  finishedAt: number | null;
}

export function startAttempt(text: string): TypingState {
  return {
    text,
    index: 0,
    keystrokes: 0,
    errors: 0,
    errorsByChar: {},
    mistakeAt: [],
    lastWrong: null,
    startedAt: null,
    finishedAt: null,
  };
}

export function isFinished(s: TypingState): boolean {
  return s.finishedAt !== null;
}

export function pressKey(s: TypingState, char: string, now: number): TypingState {
  if (isFinished(s)) return s;
  const expected = s.text[s.index];
  const startedAt = s.startedAt ?? now;
  const keystrokes = s.keystrokes + 1;

  if (char === expected) {
    const index = s.index + 1;
    return {
      ...s,
      index,
      keystrokes,
      startedAt,
      lastWrong: null,
      finishedAt: index >= s.text.length ? now : null,
    };
  }

  return {
    ...s,
    keystrokes,
    startedAt,
    errors: s.errors + 1,
    errorsByChar: { ...s.errorsByChar, [expected]: (s.errorsByChar[expected] ?? 0) + 1 },
    mistakeAt: s.mistakeAt.includes(s.index) ? s.mistakeAt : [...s.mistakeAt, s.index],
    lastWrong: char,
  };
}

export interface Stats {
  wpm: number; // words per minute, a "word" being 5 characters
  accuracy: number; // percent, 0-100
  seconds: number;
}

export function getStats(s: TypingState, now: number): Stats {
  const end = s.finishedAt ?? now;
  const ms = s.startedAt === null ? 0 : Math.max(0, end - s.startedAt);
  const minutes = ms / 60000;
  // Under 2 seconds the number jumps around too much to be useful.
  const wpm = ms < 2000 ? 0 : Math.round(s.index / 5 / minutes);
  const accuracy =
    s.keystrokes === 0 ? 100 : Math.round(((s.keystrokes - s.errors) / s.keystrokes) * 100);
  return { wpm, accuracy, seconds: Math.round(ms / 1000) };
}

/** 0 stars = below the goal (try again); 3 stars = near perfect. */
export function starsFor(accuracy: number, goal: number): 0 | 1 | 2 | 3 {
  if (accuracy < goal) return 0;
  if (accuracy >= Math.min(100, goal + 7)) return 3;
  if (accuracy >= Math.min(100, goal + 3)) return 2;
  return 1;
}

/** The characters with the most mistakes, worst first. */
export function troubleKeys(s: TypingState, limit = 3): { char: string; errors: number }[] {
  return Object.entries(s.errorsByChar)
    .map(([char, errors]) => ({ char, errors }))
    .sort((a, b) => b.errors - a.errors)
    .slice(0, limit);
}
