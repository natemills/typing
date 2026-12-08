"use client";

import { useEffect, useRef, useState } from "react";
import {
  familyForKey,
  keyForChar,
  keysToHighlight,
  spokenKeyName,
  type Layout,
} from "@/lib/keyboard";
import type { Lesson } from "@/lib/lessons";
import { getStats, pressKey, startAttempt, starsFor, troubleKeys, type Stats } from "@/lib/typing";
import Keyboard from "./Keyboard";
import Hands from "./Hands";
import TypingText from "./TypingText";
import type { Result } from "./Results";

interface Props {
  lesson: Lesson;
  layout: Layout;
  onFinish: (stats: Stats, result: Result) => void;
  onQuit: () => void;
}

export default function TypingScreen({ lesson, layout, onFinish, onQuit }: Props) {
  const [state, setState] = useState(() => startAttempt(lesson.text));
  const [shake, setShake] = useState(0);
  const [capsLock, setCapsLock] = useState(false);
  const [now, setNow] = useState(0);
  const finished = useRef(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  // Keyboard input for the whole page: no text box to click into.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      setCapsLock(e.getModifierState?.("CapsLock") ?? false);
      if (e.key === "Escape") {
        e.preventDefault();
        onQuit();
        return;
      }
      if (e.key.length !== 1) return; // Shift, Tab, arrows and so on
      e.preventDefault(); // stop Space scrolling and "/" or "'" opening quick find
      const t = Date.now();
      setState((s) => {
        const next = pressKey(s, e.key, t);
        if (next.errors > s.errors) setShake((n) => n + 1);
        return next;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onQuit]);

  // Tick the live numbers twice a second once typing starts.
  useEffect(() => {
    if (state.startedAt === null || state.finishedAt !== null) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [state.startedAt, state.finishedAt]);

  // Hand off to the results screen a moment after the last key.
  useEffect(() => {
    if (state.finishedAt === null || finished.current) return;
    finished.current = true;
    const stats = getStats(state, state.finishedAt);
    const id = setTimeout(
      () =>
        onFinishRef.current(stats, {
          ...stats,
          stars: starsFor(stats.accuracy, lesson.goalAccuracy),
          goal: lesson.goalAccuracy,
          trouble: troubleKeys(state),
        }),
      600,
    );
    return () => clearTimeout(id);
  }, [state, lesson.goalAccuracy]);

  const nextChar = state.text[state.index];
  const highlight = keysToHighlight(layout, nextChar);
  const activeFamilies = highlight
    .map((id) => familyForKey(layout, id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
  const letterFamily = activeFamilies[0];
  const wrongKeyId = state.lastWrong ? keyForChar(state.lastWrong.toLowerCase())?.keyId : null;
  const stats = getStats(state, state.finishedAt ?? (now || Date.now()));
  const percent = Math.round((state.index / state.text.length) * 100);

  return (
    <section className="typing-screen">
      <header className="bar">
        <button className="link-button" onClick={onQuit}>
          <kbd>esc</kbd> Lessons
        </button>
        <h1>{lesson.title}</h1>
        <div className="live">
          <span>
            <strong>{stats.wpm}</strong> words/min
          </span>
          <span>
            <strong>{stats.accuracy}%</strong> accuracy
          </span>
        </div>
      </header>

      <div className="progress" aria-label={`${percent}% done`}>
        <div style={{ width: `${percent}%` }} />
      </div>

      <TypingText state={state} shake={shake} />

      <div className="hint" aria-live="polite">
        {state.finishedAt !== null ? (
          <span>Nice work!</span>
        ) : state.lastWrong ? (
          <span className="oops">
            You pressed <b>{spokenKeyName(state.lastWrong)}</b>. Try{" "}
            <b>{spokenKeyName(nextChar)}</b>.
          </span>
        ) : state.startedAt === null ? (
          <span>Put your fingers on the home row. Start typing when you are ready.</span>
        ) : letterFamily ? (
          <span>
            <i className="dot" style={{ background: letterFamily.color }} />
            {spokenKeyName(nextChar)} with your <b>{letterFamily.name.toLowerCase()}</b>
            {letterFamily.finger === "thumb" ? "" : " finger"}
          </span>
        ) : null}
        {capsLock && <span className="caps-warning">Caps Lock is on</span>}
      </div>

      <Keyboard layout={layout} highlight={highlight} wrongKey={wrongKeyId} />
      <Hands layout={layout} active={activeFamilies} />
    </section>
  );
}
