"use client";

import { useCallback, useEffect, useState } from "react";
import placeholderLayout from "@/data/layouts/placeholder.json";
import homeRow from "@/data/lessons/home-row.json";
import type { Layout } from "@/lib/keyboard";
import { loadProgress, saveResult, type Progress } from "@/lib/progress";
import type { Lesson } from "@/lib/lessons";
import type { Stats } from "@/lib/typing";
import LessonMenu from "@/components/LessonMenu";
import TypingScreen from "@/components/TypingScreen";
import Results, { type Result } from "@/components/Results";

// Phase 1: one layout and one unit. Later phases load these per class.
const layout = placeholderLayout as Layout;
const lessons = homeRow.lessons as Lesson[];

type Screen =
  | { name: "menu" }
  | { name: "typing"; lesson: Lesson; attempt: number }
  | { name: "results"; lesson: Lesson; result: Result };

export default function Home() {
  const [screen, setScreen] = useState<Screen>({ name: "menu" });
  const [progress, setProgress] = useState<Progress>({});

  useEffect(() => setProgress(loadProgress()), []);

  const start = useCallback(
    (lesson: Lesson) => setScreen({ name: "typing", lesson, attempt: Date.now() }),
    [],
  );

  const finish = useCallback((lesson: Lesson, stats: Stats, result: Result) => {
    setProgress(saveResult(lesson.id, stats, result.stars));
    setScreen({ name: "results", lesson, result });
  }, []);

  const nextLesson = (lesson: Lesson) => {
    const i = lessons.findIndex((l) => l.id === lesson.id);
    return lessons[i + 1];
  };

  return (
    <main className="app">
      {screen.name === "menu" && (
        <LessonMenu
          unit={homeRow.unit}
          lessons={lessons}
          layout={layout}
          progress={progress}
          onStart={start}
        />
      )}
      {screen.name === "typing" && (
        <TypingScreen
          key={screen.attempt}
          lesson={screen.lesson}
          layout={layout}
          onFinish={(stats, result) => finish(screen.lesson, stats, result)}
          onQuit={() => setScreen({ name: "menu" })}
        />
      )}
      {screen.name === "results" && (
        <Results
          lesson={screen.lesson}
          result={screen.result}
          next={nextLesson(screen.lesson)}
          onRetry={() => start(screen.lesson)}
          onNext={(l) => start(l)}
          onMenu={() => setScreen({ name: "menu" })}
        />
      )}
    </main>
  );
}
