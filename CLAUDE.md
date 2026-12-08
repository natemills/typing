# Notes for Claude

Read SPEC.md before starting work. It is the product spec and lists the build phases. Phase 1 is done; check with the user before starting the next phase.

## Users

Students are 8 to 11 years old, using Chromebooks in a classroom. Keep text large, contrast high, and everything usable from the keyboard alone (no mouse). Accuracy comes before speed.

## Code layout

- `lib/typing.ts`: the typing engine. Pure functions, covered by `lib/typing.test.ts`.
- `lib/keyboard.ts`: physical keyboard model and finger-family lookups.
- `data/layouts/*.json`: finger-family layouts. Families are data, never hard-coded; the district uses its own families.
- `data/lessons/*.json`: lessons and practice texts. Texts are original; never copy Typing Pal or other products.
- `components/`: React components. `app/page.tsx` switches between menu, typing and results.

## Rules

- Run `npm test` and `npm run build` before committing.
- The site is a static export (`output: "export"`) deployed to GitHub Pages from `main`. When accounts and a database arrive (phase 2), the plan is Supabase plus Vercel.
- Student privacy: store the minimum (first name, last initial, class, results). No analytics, ads or tracking scripts.
- Writing in the UI: short, plain sentences a 3rd grader can read. No em dashes.
