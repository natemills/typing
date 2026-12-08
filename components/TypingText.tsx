import type { TypingState } from "@/lib/typing";

interface Props {
  state: TypingState;
  shake: number; // changes on every wrong key, to replay the shake
}

/** The practice text, wrapped only at spaces so words never split. */
export default function TypingText({ state, shake }: Props) {
  const { text, index, mistakeAt } = state;
  const words: { start: number; chars: string }[] = [];
  let i = 0;
  for (const w of text.split(" ")) {
    words.push({ start: i, chars: w });
    i += w.length + 1;
  }

  const charClass = (pos: number) => {
    const missed = mistakeAt.includes(pos);
    if (pos < index) return missed ? "ch done missed" : "ch done";
    if (pos === index) return missed ? "ch current missed" : "ch current";
    return "ch";
  };

  return (
    <p className="typing-text" aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi}>
          <span className="word">
            {[...w.chars].map((c, ci) => {
              const pos = w.start + ci;
              return (
                <span key={pos === index ? `${pos}-${shake}` : pos} className={charClass(pos)}>
                  {c}
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 && (
            <span
              key={w.start + w.chars.length === index ? `s-${shake}` : "s"}
              className={`${charClass(w.start + w.chars.length)} space`}
            >
              {" "}
            </span>
          )}
        </span>
      ))}
    </p>
  );
}
