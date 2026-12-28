# BLACKVAULT

**Every secret has a story.**  
A cinematic detective-game platform by BLACKVAULT STUDIOS.

## Play the prototype

Open `index.html` in a modern browser (or serve this directory with a static HTTP server). Select **The Missing Negative**, then **Begin Investigation**. No build step is required.

### Playable now — Case 004
- An original, self-contained fictional mystery at the Vale Photography Archive.
- Eight records with document inspection and a three-frame CCTV transcript review.
- Four suspect dossiers and 13 interactive interrogation questions.
- Chronology reconstruction, evidence-pair deduction board and detective notebook.
- Accusation with suspect, motive, method and three supporting exhibits.
- Score out of 100, solution reveal, and local progress/resume/replay.
- Cinematic original archive illustration, dark/antique-gold design and responsive interface.

Five other case briefings remain in development. The multiplayer filters remain, but multiplayer is not yet implemented.

## Technical structure
- `index.html`, `styles.css`, `app.js`: responsive archive and case entry.
- `investigate.html`, `investigation.css`, `investigation.js`: investigation UI.
- `cases/missing-negative.js`: authored case content and solution.
- `investigation-core.js`: pure, reusable progress normalization and scoring.
- `assets/vale-archive.webp`: generated fictional location artwork.
- `tests/core.test.js`: case consistency, scoring and normalization tests.

Run the automated tests with Node.js 18 or later:

```sh
node --test tests/core.test.js
```

## Current limitations and next milestones
This release implements a local solo investigation. Progress lives in the browser rather than a database. Evidence records and CCTV frames are presented as authored transcripts; actual in-world photographs, full-motion footage and suspect portraits are a future asset pass. The answer is bundled in client-side case data, so this is not a tamper-resistant competitive game.

1. Build authenticated server-side case delivery and solution validation, with a database for progression.
2. Implement private multiplayer rooms, invitation codes, server-authoritative synchronized evidence, collaborative deductions and host progression.
3. Expand the case library, add case administration, and develop rich visual evidence assets.
4. Add deployment, security, accessibility and end-to-end coverage.

© 2026 BLACKVAULT STUDIOS
