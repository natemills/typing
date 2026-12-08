# Keyboarding Practice

A touch-typing practice app for 3rd to 5th graders, built for classroom use on Chromebooks. The full plan is in [SPEC.md](SPEC.md).

## Phase 1 (this version)

- Five home-row lessons
- Typing screen that marks the next letter and any mistakes
- On-screen keyboard colored by finger family, with the next key lit
- Hand guide that shows which finger to use
- Live words per minute and accuracy, then a results screen with stars and keys to practice
- Works with the keyboard alone: number keys pick a lesson, Enter continues, Esc goes back

No accounts yet. Stars and best scores are saved in the browser on that computer only.

## Try it

When the site is published on GitHub Pages, open:

https://natemills.github.io/typing/

## Change the finger families

Finger families live in `data/layouts/placeholder.json`. Each family has a name, a color, a finger and a list of keys. Every key on the keyboard must belong to exactly one family; `npm test` checks this.

To add the district's layout, copy the file, edit it, and point `app/page.tsx` at the new file.

## Change the lessons

Lessons live in `data/lessons/home-row.json`. Each lesson has a title, the new keys it teaches, an accuracy goal and the practice text.

## Run it on a computer

Requires Node.js 22 or newer.

```
npm install
npm run dev     # opens at http://localhost:3000
npm test        # runs the checks
npm run build   # builds the static site into out/
```
