// Phase 1 keeps progress in this browser only. Phase 2 replaces this with
// student accounts and a database.
import type { Stats } from "./typing";

export interface LessonProgress {
  stars: number;
  bestWpm: number;
  bestAccuracy: number;
}
export type Progress = Record<string, LessonProgress>;

const KEY = "keyboarding-practice.progress.v1";

export function loadProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Progress;
  } catch {
    return {};
  }
}

export function saveResult(lessonId: string, stats: Stats, stars: number): Progress {
  const all = loadProgress();
  const prev = all[lessonId];
  all[lessonId] = {
    stars: Math.max(prev?.stars ?? 0, stars),
    bestWpm: Math.max(prev?.bestWpm ?? 0, stars > 0 ? stats.wpm : 0),
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, stats.accuracy),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage can be blocked; progress then lasts only until the page closes.
  }
  return all;
}
