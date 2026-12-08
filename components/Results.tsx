"use client";

import { useEffect } from "react";
import { spokenKeyName } from "@/lib/keyboard";
import type { Lesson } from "@/lib/lessons";
import type { Stats } from "@/lib/typing";
import Stars from "./Stars";

export interface Result extends Stats {
  stars: 0 | 1 | 2 | 3;
  goal: number;
  trouble: { char: string; errors: number }[];
}

interface Props {
  lesson: Lesson;
  result: Result;
  next?: Lesson;
  onRetry: () => void;
  onNext: (lesson: Lesson) => void;
  onMenu: () => void;
}

const MESSAGES = ["Keep practicing!", "You passed!", "Great job!", "Amazing!"];

export default function Results({ lesson, result, next, onRetry, onNext, onMenu }: Props) {
  const passed = result.stars > 0;
  const primary = passed && next ? () => onNext(next) : onRetry;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") primary();
      else if (e.key === "r" || e.key === "R") onRetry();
      else if (e.key === "Escape") onMenu();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [primary, onRetry, onMenu]);

  return (
    <section className="results">
      <p className="eyebrow">{lesson.title}</p>
      <h1>{MESSAGES[result.stars]}</h1>
      <Stars count={result.stars} size="large" />

      <div className="result-stats">
        <div>
          <strong>{result.accuracy}%</strong>
          <span>accuracy</span>
          <small>goal {result.goal}%</small>
        </div>
        <div>
          <strong>{result.wpm}</strong>
          <span>words per minute</span>
        </div>
        <div>
          <strong>{result.seconds}</strong>
          <span>seconds</span>
        </div>
      </div>

      {!passed && (
        <p className="coach">
          Slow down and watch for the lit key. Accuracy first, speed comes later.
        </p>
      )}

      {result.trouble.length > 0 && (
        <p className="trouble">
          Keys to practice:{" "}
          {result.trouble.map((t) => (
            <kbd key={t.char}>{spokenKeyName(t.char)}</kbd>
          ))}
        </p>
      )}

      <div className="actions">
        <button className="primary" onClick={primary} autoFocus>
          {passed && next ? `Next: ${next.title}` : passed ? "Practice again" : "Try again"}
          <kbd>enter</kbd>
        </button>
        {passed && next && (
          <button onClick={onRetry}>
            Practice again <kbd>R</kbd>
          </button>
        )}
        <button onClick={onMenu}>
          Lessons <kbd>esc</kbd>
        </button>
      </div>
    </section>
  );
}
