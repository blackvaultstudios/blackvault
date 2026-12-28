# BLACKVAULT

**Every secret has a story.**  
A cinematic detective-game platform by BLACKVAULT STUDIOS.

## Play

Open `index.html` in a modern browser (or serve the project through a static HTTP server), select any case, and begin the investigation. No build step or registration is needed.

## Language

Use the English / العربية switch on the home page or during a case. Arabic includes the six full cases, evidence, interviews, CCTV descriptions, answers, scoring and right-to-left layout. Language preference and case progress are stored separately, so switching languages preserves completed actions and notes. Footage itself is unchanged.

## Case archive

| Case | Category | Difficulty |
| --- | --- | --- |
| 001 — The Last Train | Kidnapping | Advanced |
| 002 — The Silent Room | Homicide (non-graphic) | Advanced |
| 003 — Blackout Protocol | Archive theft | Expert |
| 004 — The Missing Negative | Artifact theft | Moderate |
| 005 — The Red Ledger | Financial fraud | Advanced |
| 006 — Room 17 | Disappearance | Advanced |

All six original fictional investigations are playable in solo mode. Every case has separate clues, suspects, motives, alibis, interviews, timelines, supported deductions and a consistent resolution. The case archive filters by crime category and indicates local progress or the final score.

### Investigation features
- 43 evidence records across the six cases, 19 fictional suspects, and 58 scripted interview questions.
- Interactive inspection, retained CCTV frame records where applicable, case chronology and evidence connection board.
- Private detective notebook, per-case browser persistence, resume and replay.
- Accusation with suspect, motive, method and exactly three supporting exhibits.
- Score out of 100, case resolution and explanation of the key deductions.
- Six original illustrated locations and a responsive dark/antique-gold interface.
- AI-generated, fictional CCTV recreation for Cases 001 and 004 with native playback controls. The written retained records remain the source of exact clue details.

## Technical structure
- `index.html`, `styles.css`, `app.js`: responsive case archive and entry.
- `investigate.html`, `investigation.css`, `investigation.js`: reusable investigation UI.
- `cases/collection.js`, `cases/missing-negative.js`: authored case catalog, case data and resolutions.
- `investigation-core.js`: pure progress normalization and scoring.
- `assets/`: original fictional location artwork and CCTV media.
- `tests/`: scoring, case consistency, media references and simulated UI interaction tests.

Run automated tests (Node.js 18 or later):

```sh
node --test tests/*.test.js
```

## Guided checkpoints

Five checkpoints must be verified before submitting the final report: briefing comprehension, evidence interpretation, interview interpretation, exact chronology, and four prompted evidence connections. Wrong attempts receive a generic retry message with no hints, correct-option reveal, eliminated choices or partial-match indicators; later stages stay locked until verified. A collapsible review panel in each subsequent stage shows only earlier verified checkpoint answers, including the confirmed timeline and evidence connections. Changing a verified timeline or board requires checking it again. Existing progress is retained, but previously unfinished cases now need to pass the new checkpoints. Completed cases remain reviewable.

Answer choices are independently shuffled using a seed saved with each attempt and have non-identical correct positions across checkpoint questions and final report questions. This preserves order when changing language or refreshing; restarting gets a new seed.

## Guided interface

The case library opens investigations directly, puts the introductory case first, and uses persistent evidence progress plus plain-language next-step buttons. The responsive layout increases text contrast and touch target sizes without changing case scoring or saved progress.

## Current limitations and next milestones

This is a local-browser solo release. All case answers are included in client-side data; it is not a tamper-resistant competitive game. Progress is per browser/device and not synchronized. CCTV videos are AI-generated fictional recreations rather than actual surveillance recordings. Retained record descriptions remain available for precise clues, and not every case has moving footage yet. The homicide case describes fictional death without graphic detail.

Multiplayer is deliberately deferred until the project owner and developer plan the room, hosting, database and synchronization architecture together. Account progression, actual suspect portraits, more visual evidence, and real-browser/device verification remain future work.

© 2026 BLACKVAULT STUDIOS


### Forensics and CCTV (v7)

Eleven fictional lab comparisons are available across all six cases: fingerprint and footwear impressions with four shuffled control samples. Players can enlarge the visual exhibits, compare patterns, and verify a match without revealing the correct answer after a failed attempt. Successful comparisons are saved locally and required before collecting new evidence with a lab exhibit. Prior saved evidence remains collected. The lab results deliberately distinguish compatibility with a reference sample from personal identification or proof of guilt. All scan images are synthetic, generated with `scripts/generate-forensics.py` (Pillow + NumPy), not sourced from real biometric data.

The two existing original fictional CCTV MP4 reconstructions (archive and railway station) support native video controls, ±5-second seeks, replay, speed selection, elapsed time and retry. Retained archive descriptions are reviewed independently of the short video; frame navigation does not reload the player and reviews are saved. Both files are H.264/yuv420p with no decoding errors. Cases without a CCTV record retain their original evidence-based narratives.

Run the game tests with `node --test tests/*.test.js`.
