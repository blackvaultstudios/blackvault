# BLACKVAULT

**Every secret has a story.**  
A cinematic detective-game platform by BLACKVAULT STUDIOS.

## V9 — Field Mode (separate test deployment)

The default case cards now open the optional **open investigation** mode.
The original guided solo games and room mode remain available and keep their
existing progress/checkpoint data. Field Mode uses a separate versioned save
key and separate multiplayer room type. It does not force players to complete
all evidence or interviews in order. Investigate a scene, file records to unlock
leads, search an archive by a recovered reference, inspect CCTV and forensic
scans, challenge statements with exhibit codes, and build a pinboard before
submitting a written final accusation.

All six cases are supported in English and Arabic. There are 19 individually
assigned fictional AI-generated portraits, case-specific lead dependencies,
six archive search tasks and twelve authored follow-up replies. Multiplayer
roles are assigned as field detective, digital analyst and interrogator;
specialists control access to their assigned sources until those records are
filed and shared. If no player holds a particular role, teammates can cover it.
The host alone submits the final report. The game uses deterministic checks,
not an AI conversation model. The CCTV reconstructions and record details
remain fictional. Field scoring rewards the culprit, motive, method, proof,
connections and confronted statements; failed exploration does not lower it.

Run `node --test tests/*.test.js` (56 passing in development) for all six field
lead chains, archive searches, challenges, score calculation, room roles,
and the original guided-mode regressions. The optional Cloudflare preview
is separate from the main site. No production publication is authorized.
The deployed preview was verified in real Chrome: scene hotspots, portraits,
lead unlock, incorrect and correct archive queries, confrontation replies,
CCTV playback, board connections, and three distinct online specialist roles
with shared English/Arabic chat and persisted room progress. Physical-phone
and full end-to-end browser scoring verification remain pending. The optional
`node tests/browser-field.cjs` mobile regression requires a working Chromium
binary; the local launcher lacks its underlying executable.

### Flexible written answers (V9.1)

All six cases now accept natural English and Arabic deductions, common
Lebanese Arabic wording, alternative keywords, and small spelling mistakes.
Culprit names can be written in sentences; exact evidence references and
numeric facts accept common equivalent formatting. Clearly incorrect
conclusions and the original distractors remain rejected without revealing
the correct answer. The deterministic checker is free and requires no AI
API; unusual valid phrasing or complex negation may still need rewording.
The regression suite now has 63 passing tests, including 60 bilingual
paraphrases and original distractors, suspect names, spelling and formatting.

## V8 development branch — separate test Worker only

This branch started with a **free local-network multiplayer** version and written
answers to both solo and shared investigations. It is not the live GitHub Pages
release. Do not merge or deploy without the owner's separate approval.

### Play with friends on the same Wi-Fi (2–6 detectives)

1. Install Node.js (18+) if needed.
2. Clone/download this development branch, then run from the project directory:

   ```sh
   node multiplayer/server.js
   ```

3. On the host computer open `http://localhost:8080/multiplayer.html`.
   Friends on the same trusted Wi-Fi open `http://HOST-LAN-IP:8080/multiplayer.html`
   (replace HOST-LAN-IP with the computer's local IP address).
4. Create a private room, choose any of the six cases, and share its code.
   Each detective joins with a name and chooses English or Arabic.
   The host alone closes the final report. Everyone receives the result.

No subscriptions, API keys, databases or external dependencies are needed.
The server synchronizes evidence, interviews, lab comparisons, CCTV review,
timeline, four connections, checkpoints, chat and the final report. Updates
use authenticated room requests and revision checks. Sessions survive refresh and rejoin on the same browser; local room state survives server restarts through
`.blackvault-rooms.json` (ignored by Git). Inactive rooms expire after 24 hours.
The local server is meant for a trusted network: do not expose it directly
to the public internet. The optional internet hosting adapter is described
below. Provider runtime verification, recovery across devices, and moderation
remain future work.

### Written answers

No answer options are presented for the three deduction questions, final
accusation, forensic match number or connection exhibit codes. Timeline still
uses reorder controls. English and Arabic responses are checked with authored
concept groups and canonical phrases; unrelated answers are rejected without
revealing solutions. This is a deterministic checker, not AI: it cannot
understand every valid paraphrase, negation, or spelling mistake. The original
case files still ship answers to the browser, so this is not tamper-resistant.
Verified earlier deductions stay reviewable. Solo final-report drafts save
locally. Older completed solo results preserve their original scoring.

New reports are scored out of 100: culprit 25, motive 10, method 10,
three supporting exhibits 20, verified connections 15, timeline 10, and
checkpoint accuracy 10 (minus two per failed verification, floor zero).
Ranks: Master Detective (90+), Senior Investigator (75+), Detective (60+),
Rookie (below 60).

### Tests

```sh
node --test tests/*.test.js
```

The tests cover all six case workflows, bilingual typed answers, legacy saves,
wrong-answer handling, room authentication, synchronization, scoring, and
server restart persistence. Optional real-browser regression:
`node tests/browser-multiplayer.cjs` requires Playwright and Chromium installed
locally; it has not yet been run successfully in the development environment.
Mobile visual inspection and CCTV playback still need verification on actual
browsers. The V8.1 section below supersedes the initial milestone with added footage and story expansions.

## V8.1 expert edition — test deployment, not production

All six cases now have Expert difficulty, 61 evidence exhibits (18 added),
19 suspects, 64 interview questions (6 added), eight events per case,
and two extra written verification questions per case. The additional challenges
require independent record comparisons, calculations, corrected clocks, account
identifiers, or checks against red herrings. Chronology timestamps are hidden
until verification. Collected evidence no longer displays a conclusion that
would spoil the deduction. The Missing Negative includes three matching synthetic
archive-image exhibits to inspect visually. All cases retain the written records
for accessibility. Eleven lab comparisons include written lab reports.

All six cases now have an actual MP4 video player. Four original animated
fictional CCTV reconstructions were added for Cases 002, 003, 005 and 006.
These are stylized, computer-generated reenactments, not recordings of real
people or events. The two older original video assets are retained.
All six were decoded locally and support HTTP byte-range playback; native
controls, manual replay, ±5s seeks, speed and retry are available. Camera
transcripts remain accessible if playback fails.

Prior completed scores are retained on migration; unfinished investigations
preserve valid discoveries, notes and interviews, but newly expanded stages must
be reverified. Multiplayer supports explicit host transfer on leaving a room,
local-device rejoin, persisted sessions, and shared written answers. Room state
expires 24 hours after the last mutation.

### Optional internet multiplayer (free-tier hosting prepared)

A separate Cloudflare Workers/Durable Objects adapter and static build are
included. Cloudflare documents SQLite-backed Durable Objects on Workers Free.
See [Durable Objects overview](https://developers.cloudflare.com/durable-objects/)
and [pricing and free allowances](https://developers.cloudflare.com/durable-objects/platform/pricing/).
This is subject to provider quotas; do not enable a paid plan. The free plan may
reject requests when quotas are exhausted. A separate test Worker was deployed successfully on 28 December 2026; the
original GitHub Pages release remains unchanged. The existing GitHub Pages
site remains unaffected.

Development-only local build:

```sh
node scripts/build-public.js
node --test tests/*.test.js
```

Once the project owner separately approves publication and creates/connects a
Workers Free account, use Wrangler to preview locally, then deploy the approved
branch. Do not run a cloud deployment command before approval. The adapter
uses a Durable Object per private room, authenticated room tokens, serialized
updates and automatic expiry, serves only allowlisted build assets, and includes
best-effort rate limiting. Public-service load, provider runtime compatibility,
mobile browsers, and internet latency still need testing. There is no claim that
the client-side game answers are tamper-resistant. Local multiplayer needs only
Node.js 18+.

### Cloudflare test-worker build troubleshooting

The separate test Worker is authorized for preview testing only. Its build
must use `development/multiplayer-v8`, not `main`. Set the root directory to
the repository root, the build command to `node scripts/build-public.js`, and
the deploy command to `npx wrangler deploy`. The root of this branch contains
both `scripts/build-public.js` and `wrangler.toml`. If a build reports
MODULE_NOT_FOUND for that script, inspect the Cloudflare build's branch and
commit, and start a fresh build for the development branch rather than
retrying an older commit. Keep the Worker on the free plan and leave the
production GitHub Pages branch unchanged pending final review and approval.

### V8.2 browser-test fixes

The deployed preview was opened in Chrome; room creation and Arabic display
worked, and wrong written answers revealed no solution. Corrected the lobby
and invite language, made a new named join distinct from resuming a saved
detective, separated checkpoint drafts by stage, and accepted natural English
and Arabic paraphrases of the railway briefing. The homepage now correctly
explains written answers and accuracy penalties. Full phone and real-browser
end-to-end verification remains in progress. Production is not authorized.

### Verification

- Automated Node tests: 48 passing, covering all six expert case workflows,
  language, no-spoiler validation, migration, private-room rules, synchronization,
  HTTP media ranges, and hosting adapter logic using mocked Durable Object storage.
- All six videos decoded without errors using FFmpeg.
- Chromium browser regression is present but the local browser executable
  is missing; visual/interaction verification on real phones and the cloud
  runtime is not certified.

## Play (original release documentation)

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

In the original live release, multiplayer is unavailable; the V8 development branch adds the local-network prototype described above. Account progression, actual suspect portraits, more visual evidence, and real-browser/device verification remain future work.

© 2026 BLACKVAULT STUDIOS


### Forensics and CCTV (v7)

Eleven fictional lab comparisons are available across all six cases: fingerprint and footwear impressions with four shuffled control samples. Players can enlarge the visual exhibits, compare patterns, and verify a match without revealing the correct answer after a failed attempt. Successful comparisons are saved locally and required before collecting new evidence with a lab exhibit. Prior saved evidence remains collected. The lab results deliberately distinguish compatibility with a reference sample from personal identification or proof of guilt. All scan images are synthetic, generated with `scripts/generate-forensics.py` (Pillow + NumPy), not sourced from real biometric data.

The two existing original fictional CCTV MP4 reconstructions (archive and railway station) support native video controls, ±5-second seeks, replay, speed selection, elapsed time and retry. Retained archive descriptions are reviewed independently of the short video; frame navigation does not reload the player and reviews are saved. Both files are H.264/yuv420p with no decoding errors. Cases without a CCTV record retain their original evidence-based narratives.

Run the game tests with `node --test tests/*.test.js`.

