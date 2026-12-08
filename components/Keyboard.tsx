import { KEY_ROWS, familyForKey, type Layout } from "@/lib/keyboard";

interface Props {
  layout: Layout;
  highlight: string[]; // key ids to light up
  wrongKey?: string | null; // key id the student just pressed by mistake
}

export default function Keyboard({ layout, highlight, wrongKey }: Props) {
  return (
    <div className="keyboard" role="img" aria-label="Keyboard showing the next key">
      {KEY_ROWS.map((row, r) => (
        <div className="kb-row" key={r}>
          {row.map((key) => {
            const fam = familyForKey(layout, key.id);
            const lit = highlight.includes(key.id);
            const wrong = wrongKey === key.id && !lit;
            const homeBump = key.id === "f" || key.id === "j";
            return (
              <div
                key={key.id}
                className={`key${lit ? " lit" : ""}${wrong ? " wrong" : ""}`}
                style={
                  {
                    "--w": key.width,
                    "--fam": fam?.color ?? "#eee",
                  } as React.CSSProperties
                }
              >
                {key.shiftLabel && <span className="shift-label">{key.shiftLabel}</span>}
                <span className="label">{key.label}</span>
                {homeBump && <span className="bump" aria-hidden />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
