# Keyboarding Practice App: Build Spec

Dec 4, 2026 · @Nathan Mills

## Overview

The app is a web-based keyboarding program for 3rd, 4th and 5th graders, used in the classroom on Chromebooks, with student accounts and a teacher dashboard. It matches the district's own finger families, which Typing Pal can't do.

- **First users:** one instructor and her classes.
- **Next:** other teachers in the district, each with their own classes.
- **Later:** a paid product, once the pilot proves it works.

The build targets the first users but structures accounts and data so that adding teachers and schools later doesn't require a rewrite.

## Users and roles

Three roles cover now and later. Only the first two ship in version 1.

| Role | Can do | Version |
| --- | --- | --- |
| Student | Sign in, take lessons, games and tests, see own progress and badges | 1 |
| Teacher | Create classes, add students, set goals, assign or lock activities, view reports, print certificates | 1 |
| School admin | Add teachers, set the school's finger-family layout, see school-wide reports | Later |

Each teacher sees only their own classes. A student belongs to one class at a time and can be moved between classes.

## Student experience

Students follow a fixed lesson path and must reach an accuracy goal before moving on, because accuracy comes before speed at this age.

**Sign-in**

- Google sign-in with the school account, since Chromebooks already use one.
- Backup for younger students: a class code plus a picture password the teacher can reset.

**Lesson path**

1. Home row
2. Top row
3. Bottom row
4. Capital letters and the Shift keys
5. Punctuation
6. Number row
7. Short sentences and paragraphs at grade level

**Typing screen**

- Practice text with the next character highlighted and mistakes marked as they happen.
- On-screen keyboard colored by finger family, with the next key lit and the correct hand and finger shown.
- Live speed (words per minute) and accuracy, plus a results screen with stars and the keys that gave trouble.
- Typing only from the keyboard, with no mouse needed, so hands stay in position.

**Practice and motivation**

- Adaptive drills that build practice from each student's weakest keys and finger families.
- Timed tests: a starting test, check-ins, and a final test that the teacher can grade.
- One or two simple games, each of which the teacher can turn off.
- Badges, personal bests and a printable certificate.

**Accessibility**

- A dyslexia-friendly font, large text, dark mode, and sound on or off.

All lesson texts are original, written by the teacher or drafted with Claude and approved by her. Nothing is copied from Typing Pal.

## Configurable finger families

Finger families are a setting, not code, so the app can match this district now and any other district later.

- A finger family has a name, a color, the finger that types it, and its list of keys.
- The district's families ship as the default layout. A standard home-row layout is included as a second option.
- A setup screen lets the teacher (later, a school admin) edit families: rename, recolor, and drag keys between them.
- The on-screen keyboard, the hand guide, lesson order, adaptive drills and reports all read from the active layout.
- Reports show accuracy and speed by finger family, so the teacher sees results in the same terms she teaches.

## Teacher dashboard and reports

The dashboard answers three questions at a glance: who is working, who is stuck, and who is ready to move on.

**Classes and students**

- Create classes and add students one at a time or from a CSV roster.
- Reset a student's password or picture password.
- Set speed and accuracy goals by class or by student.
- Assign lessons, lock games or later lessons, and post a welcome message.

**Monitoring**

- Class roster showing each student's current lesson, last sign-in, average speed, accuracy and practice time.
- Live view during class: who is online and what each student is working on.
- Student detail page: progress over time, best and worst keys, results by finger family, test history.

**Grading and sharing**

- Grading rules the teacher sets, such as a grade based on speed and accuracy against the goal.
- CSV export of class results for the gradebook.
- Printable parent progress report and certificates, one at a time or for the whole class.

## Student privacy

Get district approval before any real student data goes into the app. Students are 8 to 11 years old, and Utah law covers any outside provider that handles their data.

- Utah's Student Data Protection Act ([Utah Code 53E-9-309](https://le.utah.gov/xcode/Title53E/Chapter9/C53E-9-S309_2020051220200512.pdf)) limits a provider's use of student data to the contracted purpose and bans using it for targeted advertising.
- Utah districts commonly sign the [national Student Data Privacy Consortium agreement](https://sdpc.a4l.org/agreements/2025-10-14_6605_5101_signed_agreement_file.pdf), which has a Utah exhibit covering audit rights and naming any subprocessors (for this app, the hosting and database companies).
- FERPA (federal) also applies to student records.

Design choices that keep the risk low:

- Store only first name, last initial, class and typing results. No birthdates, addresses or photos.
- No ads, no tracking scripts, no selling or sharing of data.
- Teachers can export or delete a student's data, and accounts inactive for a year are deleted automatically.
- Data is encrypted in transit and at rest, and hosted in the US.

While it's one teacher's tool, the district technology or privacy office is the first stop. Selling it later means signing these agreements as a vendor, so the design should be ready for that from the start.

## Tech stack and architecture

The app runs in the Chromebook's browser, so there is nothing to install on student machines. The stack below is common, well documented, and works well with Claude Code.

| Part | Choice | Why |
| --- | --- | --- |
| App framework | Next.js with React and TypeScript | One codebase for the student app, the teacher dashboard and the server |
| Database and sign-in | Supabase (Postgres) | Built-in Google sign-in and row-level security, so each teacher sees only her own students |
| Hosting | Vercel | Deploys automatically from GitHub; free tier covers the pilot |
| Code storage | GitHub (private repository) | Version history and the place Claude Code works from |

Key design rules for Claude Code:

- Keystroke timing and error counting happen in the browser. Only the results of each attempt (speed, accuracy, errors per key) go to the database.
- Finger-family layouts, lessons and texts are stored as data, not code, so they can be edited without a new release.
- Every record carries a school and teacher ID from day one, so adding schools later needs no restructuring.
- Built and tested on a Chromebook-sized screen and on Chrome first.

## Build phases

Each phase ends with something the teacher can try, so she shapes the product as it grows.

1. **Typing engine prototype.** Typing screen, finger-family keyboard, five home-row lessons, speed and accuracy. No accounts. She tests it herself.
2. **Accounts and classes.** Google sign-in, class codes, picture passwords, roster import, progress saved per student.
3. **Teacher dashboard.** Class roster stats, student detail, goals, locks, CSV export.
4. **Full curriculum.** All lesson rows, adaptive drills, timed tests, badges, certificates, finger-family editor.
5. **Classroom pilot.** One or two of her classes for a few weeks, after district approval. Fix what students and the teacher find.
6. **Other teachers.** Teacher invitations, a school admin role, school-wide layout settings.
7. **Product.** Billing, a public website, signed privacy agreements, support.

## Open questions for the teacher

- [ ] Share the district's finger-family chart: family names, colors, and which keys belong to each finger.
- [ ] Do students sign in to their Chromebooks with school Google accounts?
- [ ] Does she have a lesson sequence and practice texts, or should Claude draft them for her to edit?
- [ ] What speed and accuracy goals does she use for each grade?
- [ ] How does she grade keyboarding today?
- [ ] Who at the district approves new classroom software?
- [ ] Which Typing Pal features does she use most, and which does she never touch?
- [ ] A working name for the app.

## Starting in Claude Code

Start with phase 1 only. A working typing screen in front of the teacher will answer more questions than any further planning.

1. Create a free GitHub account and an empty private repository.
2. Export this doc as Markdown and save it in the repository as `SPEC.md`.
3. Open the repository in Claude Code and paste the prompt below.

```
Read SPEC.md. We're building phase 1 only: the typing engine prototype.

Set up a Next.js + TypeScript project. Build one page with:
- a practice text with the next character highlighted and mistakes marked
- an on-screen keyboard colored by finger family, loaded from a JSON layout file
- the next key lit, with the correct finger shown
- live words per minute and accuracy, and a results screen at the end
- five home-row lessons stored as data

No accounts or database yet. Use placeholder finger families until I provide the district's chart. Design for a Chromebook screen and kids ages 8 to 11: large text, high contrast, no mouse needed.

Ask me questions before you start if anything in the spec is unclear. Then tell me how to run it locally.
```
