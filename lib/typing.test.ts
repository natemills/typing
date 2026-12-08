import { describe, expect, it } from "vitest";
import { getStats, pressKey, startAttempt, starsFor, troubleKeys, type TypingState } from "./typing";
import { keyForChar, keysToHighlight, validateLayout, type Layout } from "./keyboard";
import placeholder from "@/data/layouts/placeholder.json";
import lessons from "@/data/lessons/home-row.json";

const typeAll = (s: TypingState, chars: string, start = 0, step = 100) =>
  [...chars].reduce((acc, c, i) => pressKey(acc, c, start + i * step), s);

describe("typing engine", () => {
  it("advances only on the correct key", () => {
    let s = startAttempt("fj");
    s = pressKey(s, "x", 0);
    expect(s.index).toBe(0);
    expect(s.errors).toBe(1);
    expect(s.errorsByChar).toEqual({ f: 1 });
    expect(s.lastWrong).toBe("x");
    s = pressKey(s, "f", 100);
    expect(s.index).toBe(1);
    expect(s.lastWrong).toBeNull();
  });

  it("finishes on the last correct character and ignores later keys", () => {
    let s = typeAll(startAttempt("fj"), "fj");
    expect(s.finishedAt).toBe(100);
    const after = pressKey(s, "x", 500);
    expect(after).toBe(s);
  });

  it("computes words per minute and accuracy", () => {
    // 10 characters over 6 seconds = 2 words in 0.1 minutes = 20 wpm
    let s = startAttempt("fffff jjjj");
    s = pressKey(s, "x", 0); // one mistake first; clock starts here
    s = typeAll(s, "fffff jjjj", 0, 600);
    s = { ...s, finishedAt: 6000 };
    const stats = getStats(s, 6000);
    expect(stats.wpm).toBe(20);
    expect(stats.accuracy).toBe(91); // 10 of 11 presses correct
  });

  it("awards stars against the lesson goal", () => {
    expect(starsFor(89, 90)).toBe(0);
    expect(starsFor(90, 90)).toBe(1);
    expect(starsFor(93, 90)).toBe(2);
    expect(starsFor(97, 90)).toBe(3);
  });

  it("lists trouble keys worst first", () => {
    let s = startAttempt("fj");
    s = pressKey(s, "x", 0);
    s = pressKey(s, "f", 1);
    s = pressKey(s, "x", 2);
    s = pressKey(s, "x", 3);
    expect(troubleKeys(s)).toEqual([
      { char: "j", errors: 2 },
      { char: "f", errors: 1 },
    ]);
  });
});

describe("keyboard and layout", () => {
  const layout = placeholder as Layout;

  it("assigns every key to exactly one finger family", () => {
    expect(validateLayout(layout)).toEqual([]);
  });

  it("uses the opposite hand's Shift for capitals", () => {
    expect(keyForChar("F")).toEqual({ keyId: "f", shift: true });
    expect(keysToHighlight(layout, "F")).toEqual(["f", "ShiftRight"]);
    expect(keysToHighlight(layout, "J")).toEqual(["j", "ShiftLeft"]);
    expect(keysToHighlight(layout, ":")).toEqual([";", "ShiftLeft"]);
  });

  it("can type every lesson with the keyboard model", () => {
    for (const lesson of lessons.lessons) {
      for (const c of lesson.text) expect(keyForChar(c), `${lesson.id}: "${c}"`).not.toBeNull();
    }
  });
});
