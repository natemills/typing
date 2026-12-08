// Physical keyboard model (US QWERTY, as on school Chromebooks) and the
// finger-family lookups that sit on top of it. Finger families come from a
// layout JSON file in data/layouts, never from this code.

export type Hand = "left" | "right" | "both";
export type Finger = "pinky" | "ring" | "middle" | "index" | "thumb";

export interface FingerFamily {
  id: string;
  name: string;
  hand: Hand;
  finger: Finger;
  color: string;
  keys: string[];
}

export interface Layout {
  id: string;
  name: string;
  note?: string;
  families: FingerFamily[];
}

export interface KeyDef {
  id: string; // matches the ids used in layout files
  label: string; // what is printed on the key
  shiftLabel?: string; // printed above the label (symbols on number row)
  width: number; // in key units; a letter key is 1
}

const k = (id: string, width = 1, label?: string, shiftLabel?: string): KeyDef => ({
  id,
  label: label ?? id.toUpperCase(),
  shiftLabel,
  width,
});

export const KEY_ROWS: KeyDef[][] = [
  [
    k("`", 1, "`", "~"), k("1", 1, "1", "!"), k("2", 1, "2", "@"), k("3", 1, "3", "#"),
    k("4", 1, "4", "$"), k("5", 1, "5", "%"), k("6", 1, "6", "^"), k("7", 1, "7", "&"),
    k("8", 1, "8", "*"), k("9", 1, "9", "("), k("0", 1, "0", ")"), k("-", 1, "-", "_"),
    k("=", 1, "=", "+"), k("Backspace", 2, "delete"),
  ],
  [
    k("Tab", 1.5, "tab"), k("q"), k("w"), k("e"), k("r"), k("t"), k("y"), k("u"), k("i"),
    k("o"), k("p"), k("[", 1, "[", "{"), k("]", 1, "]", "}"), k("\\", 1.5, "\\", "|"),
  ],
  [
    k("CapsLock", 1.75, "caps"), k("a"), k("s"), k("d"), k("f"), k("g"), k("h"), k("j"),
    k("k"), k("l"), k(";", 1, ";", ":"), k("'", 1, "'", '"'), k("Enter", 2.25, "enter"),
  ],
  [
    k("ShiftLeft", 2.25, "shift"), k("z"), k("x"), k("c"), k("v"), k("b"), k("n"), k("m"),
    k(",", 1, ",", "<"), k(".", 1, ".", ">"), k("/", 1, "/", "?"), k("ShiftRight", 2.75, "shift"),
  ],
  [k("Space", 6, "")],
];

// Characters typed with Shift, mapped to the key they live on.
const SHIFTED: Record<string, string> = {
  "~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7",
  "*": "8", "(": "9", ")": "0", _: "-", "+": "=", "{": "[", "}": "]", "|": "\\",
  ":": ";", '"': "'", "<": ",", ">": ".", "?": "/",
};

export interface KeyTarget {
  keyId: string;
  shift: boolean;
}

/** Which key (and whether Shift) produces a character. */
export function keyForChar(char: string): KeyTarget | null {
  if (char === " ") return { keyId: "Space", shift: false };
  if (char === "\n") return { keyId: "Enter", shift: false };
  if (/^[a-z0-9`\-=[\]\\;',./]$/.test(char)) return { keyId: char, shift: false };
  if (/^[A-Z]$/.test(char)) return { keyId: char.toLowerCase(), shift: true };
  if (SHIFTED[char]) return { keyId: SHIFTED[char], shift: true };
  return null;
}

export function familyForKey(layout: Layout, keyId: string): FingerFamily | undefined {
  return layout.families.find((f) => f.keys.includes(keyId));
}

/** Touch typists press Shift with the hand that is NOT typing the letter. */
export function shiftKeyFor(layout: Layout, keyId: string): string {
  const fam = familyForKey(layout, keyId);
  return fam?.hand === "left" ? "ShiftRight" : "ShiftLeft";
}

/** Every key that should light up for the next character. */
export function keysToHighlight(layout: Layout, char: string | undefined): string[] {
  if (char === undefined) return [];
  const target = keyForChar(char);
  if (!target) return [];
  return target.shift ? [target.keyId, shiftKeyFor(layout, target.keyId)] : [target.keyId];
}

/** Friendly name of the key for on-screen hints ("space", "F", "semicolon"). */
export function spokenKeyName(char: string): string {
  const names: Record<string, string> = {
    " ": "space bar", ";": "semicolon", ",": "comma", ".": "period", "/": "slash",
    "'": "apostrophe", "\n": "enter",
  };
  return names[char] ?? char.toUpperCase();
}

/** Layouts must assign every key on the keyboard to exactly one family. */
export function validateLayout(layout: Layout): string[] {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  for (const fam of layout.families) {
    for (const key of fam.keys) {
      if (seen.has(key)) problems.push(`"${key}" is in both ${seen.get(key)} and ${fam.name}`);
      seen.set(key, fam.name);
    }
  }
  for (const row of KEY_ROWS) {
    for (const key of row) {
      if (!seen.has(key.id)) problems.push(`"${key.label || key.id}" has no finger family`);
    }
  }
  return problems;
}
