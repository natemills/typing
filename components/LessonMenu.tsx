"use client";

import { useEffect, useRef } from "react";
import { familyForKey, keyForChar, spokenKeyName, type Layout } from "@/lib/keyboard";
import type { Lesson } from "@/lib/lessons";
import type { Progress } from "@/lib/progress";
import Stars from "./Stars";

interface Props {
  unit: string;
  lessons: Lesson[];
  layout: Layout;
  progress: Progress;
  onStart: (lesson: Lesson) => void;
}

export default function LessonMenu({ unit, lessons, layout, progress, onStart }: Props) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  // Keyboard only: number keys start a lesson, arrows move between cards.
  useEffect(() => {
    const firstOpen = lessons.findIndex((l) => !progress[l.id]?.stars);
    buttons.current[firstOpen === -1 ? 0 : firstOpen]?.focus();

    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= lessons.length) {
        e.preventDefault();
        onStart(lessons[n - 1]);
        return;
      }
      const i = buttons.current.findIndex((b) => b === document.activeElement);
      const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (move !== undefined) {
        e.preventDefault();
        const to = Math.min(lessons.length - 1, Math.max(0, (i === -1 ? 0 : i) + move));
        buttons.current[to]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lessons, progress, onStart]);

  return (
    <section className="menu">
      <p className="eyebrow">Keyboarding Practice</p>
      <h1>{unit}</h1>
      <p className="sub">
        Pick a lesson with the arrow keys and press <kbd>enter</kbd>, or press its number.
      </p>

      <ol className="cards">
        {lessons.map((lesson, i) => {
          const p = progress[lesson.id];
          return (
            <li key={lesson.id}>
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                className="card"
                onClick={() => onStart(lesson)}
              >
                <span className="num">{i + 1}</span>
                <span className="title">{lesson.title}</span>
                <span className="new-keys">
                  {lesson.newKeys.length > 0 ? (
                    lesson.newKeys.map((c) => {
                      const fam = familyForKey(layout, keyForChar(c)?.keyId ?? "");
                      return (
                        <span key={c} className="keycap" style={{ background: fam?.color }}>
                          {c === ";" ? ";" : spokenKeyName(c)}
                        </span>
                      );
                    })
                  ) : (
                    <span className="review">Review</span>
                  )}
                </span>
                <Stars count={p?.stars ?? 0} />
                {p?.bestWpm ? <span className="best">Best: {p.bestWpm} words/min</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="layout-note">Finger colors: {layout.name}</p>
    </section>
  );
}
