# English Talks — context for Claude

Read this first. Then, depending on the task: `docs/validazione/piano-30-giorni.md` (the 30-day validation plan: tutors, customers, thresholds — **the current priority**), `docs/validazione/scoreboard.md` (weekly numbers and decisions log), `docs/metodo-e-programma.md` (method and programme), `docs/art-direction-social.md` (social), `docs/lavorare-con-claude.md` (how to work with low token use), `docs/backlog-prodotto.md` (founders' product proposals: done and to do). It is the memory of the project: decisions, architecture, rules and what is still open.
The founders are Italian (Francesco and his partner): talk to them in Italian, plain and concrete; code and comments in English.

## The business (decided — do not reopen without being asked)
- **English Talks is a club, not a course.** "Il club dove ogni settimana parli inglese in un piccolo gruppo del tuo livello: di lavoro, di idee e di tutto ciò che ci gira intorno."
- Audience: Italians 25–45, B1–B2, who use or will use English at work. Positioning: **professional life and everything around it** (career, money, tech/AI, wellbeing, culture). No politics or divisive topics.
- **Value proposition (2 Dec 2026): community, not teaching.** A place and people to keep your English alive (maintenance), improve it and share it with people like you; the social side must be clear everywhere. Hero line: "Il posto dove il tuo inglese resta vivo. E cresce, insieme a persone come te." Landing pillars: Lo tieni allenato / Lo migliori / Lo condividi; section "Find your people" (#community). Never say we "teach" English.
- Payoff: "Good ideas deserve good conversations." Line: "In italiano sai cosa dire. Qui lo dici anche in inglese." Never use "imparare/impari" in copy (it sounds like a course).
- **Groups rotate (decided 2 Dec 2026):** small groups of 3–5, same level, but members change week to week. Sold as a strength: out of the comfort zone, new people and new points of view every week, and flexible slots if you miss one. Never promise "the same people all season".
- Formats: **Il Club** (small groups of 3–5, same level, rotating members, 1 h/week with a tutor, ~€39/month), **Open Talks** (monthly, open, €10, the trial), **Sprint** (2 weeks, coming), companies later.
- Path: 3 seasons × 8 weeks. Each week = one conversation "move" + one theme from 6 territories (`data/curriculum.ts`).
- Weekly rhythm: Monday the week's audio and kit, prepare, Thursday 60-min session, Friday personal recap. Homework ≈ 30 min + 15 optional.
- MVP = Season 1 only. Seasons 2–3 are written when the first group reaches week 8.

## Architecture
- Next.js 15 App Router, React 19, TypeScript, Tailwind v4, zod. Deployed on Vercel (project from GitHub `Frabera90/englishtalks`, branch `main`), data on Supabase (tables `week_packs`, `social_posts`, `topics`, `leads`…, storage bucket `media` for MP3s).
- Store abstraction: `lib/store.ts` → `lib/storage/supabase.ts` (prod) or `lib/storage/local.ts` (dev, `data/db.json`).
- Claude via `lib/engine/claude.ts` (`callJSON` = zod schema + repair). Season packs use `CLAUDE_MODEL` (Opus 5.5); social posts use `CLAUDE_SOCIAL_MODEL` (default Sonnet 5.5, half the cost).
- Voices stay on ElevenLabs (decided 3 Dec 2026): Kokoro (VoiceStudio's free engine) was tested and rejected as less natural. Budget: ~3,000–3,500 credits per episode, 2 episodes a week (B1+B2) ≈ 28k/month, inside Starter's 30k: regenerate voices week by week, never all 16 at once.
- Voices via ElevenLabs `lib/engine/tts.ts`: host = female voice (`ELEVENLABS_VOICE_HOST`), guest = male voice. Model `ELEVENLABS_MODEL`, default `eleven_flash_v2_5` (half the credits). Reels use `/with-timestamps` for word timings.
- Studio (password `STUDIO_PASSWORD`) at `/studio`: **Oggi** (review desk: lessons reviewed, posts approved, reels with voice, leads), **Lezioni** (`/studio/percorsi`, season packs, filters Tutte / Da rivedere / Riviste; each lesson has a section index and previous/next links), **Social** (week view, opens on the first week with posts; `/studio/social/tutti` = every post with filters), **Open Talk** (create/edit dates, topic, phrases, questions, tutor, call link, payment link; stored in Supabase table `open_talks`, migration `005_open_talks.sql`; until it runs, `lib/openTalks.ts` falls back to `data/sessions.ts` and the public site never breaks), **Richieste** (per request: contacted / paid / attended / wants the club, stored in the lead's `progress`; counters for the scoreboard), **Percorso cliente** (`/studio/percorso`: every step of the customer journey with its status and the hand-sent messages, filled with name, Open Talk and links; templates in `lib/journey.ts`, mirror of the project doc "Percorso del cliente"), Impostazioni; Temi and Calendario (older editorial flow) under "Archivio". Shared data helpers in `lib/studio/overview.ts`.
- Public: landing `/`, participant week page `/settimana/[id]` (only reviewed packs or samples, noindex), placement test `/livello` (`data/placement.ts`, 16 items A2–C1 + 2 speaking self-checks, scored in the browser; result travels with the booking request), Open Talk prep pages `/open-talk/[id]`.
- Open Talks: edited in Studio → Open Talk (table `open_talks`); `data/sessions.ts` keeps the initial list copied on first use (`OPEN_TOPICS` with dates, warm-up, phrases, questions; `OPEN_TALK_FLOW` = the tutor's 60 minutes, also shown in Studio → Open Talk). First dates: 17 Dec 2026, 14 Jan 2027, 11 Feb 2027, 19:00.

## Season packs (`lib/engine/weekpack.ts`)
- One pack per week and level: id `s1-w3-b2`. Generated in **two requests** (`part: "episode"` then `"materials"`) to stay under Vercel's 5-minute limit.
- Episode: 7–8 min dialogue in three moments; **Season 1 has a fixed cast, Nadia (host) and Tomas (guest)**, bios and arc in `data/curriculum.ts`; each week gets the summaries of the earlier weeks for continuity.
- Materials: kit (phrases, words, Italian mistakes), 9 exercises in four sections (3 ascolto, 3 mossa, 2 errori, 1 parole; `part: "exercises"` regenerates only them, on Sonnet), 3 session questions, reading (B1 300–400 / B2 500–600 words), voice prompt, 3 model answers, tutor guide minute by minute, role cards.
- Podcast text sync: `lib/audioAlign.ts` decodes the MP3 in the browser, finds pauses and splits the audio into one run per line by expected length (tested: 0.02 s mean error); words light up over the speech only. Transcript is open by default and follows the audio.
- **Tap to translate + "Le mie parole" (3 Dec 2026):** `components/week/TapText.tsx` makes every word of the dialogue transcript, the session questions and the reading tappable (press → Italian meaning, release → it fades; "+ Salva" stores word, meaning and its sentence in localStorage `et-words`; list at `/parole`). Meanings come from `pack.glossary` (word form → Italian), prepared once per lesson with Sonnet (`part: "glossary"`, words from `lib/glossary.ts`); sample weeks use `data/sampleGlossary.ts`.
- **Slower voices (3 Dec 2026):** episode voices use ElevenLabs `voice_settings` per level (`LEVEL_VOICE` in `lib/engine/tts.ts`: B1 speed 0.85, B2 0.92, higher stability); reels keep the default.
- **Simpler dialogues (3 Dec 2026):** `part: "simplify"` rewrites the existing lines in easier English with Sonnet (same number of lines, speakers, facts, kit phrases → listening exercises stay valid), clears the audio and the glossary. LEVEL targets are now easier too (B1 ≤ 10 words per sentence, top-2,000 words, no idioms). Studio → Impostazioni → "Lezioni: semplificare e tradurre" runs glossaries for all lessons and simplify + glossary + voices for weeks 1–2; other weeks one by one from their lesson page.
- Participant tools are **credit-free at runtime**: the animated audio scene (`components/week/TalkingScene.tsx`) and "Parla tu" (`components/week/SpeakBlock.tsx`, browser speech recognition + fixed checks in `lib/speakCheck.ts`). Never add paid AI calls to participant pages.

## Social machine (`lib/social/*`, `lib/engine/social.ts`, `components/social/*`)
- **21 posts a week (3 a day, decided 2 Dec 2026):** Instagram + LinkedIn + a second Instagram carousel (slot `ig2`); Instagram reels on Tue, Thu, Sat. Plan in `lib/social/plan.ts` (deterministic per ISO week). Only 4 posts a week follow the club week (LinkedIn Mon/Wed/Fri/Sun); all others rotate evenly across the six territories, so the feed is not only about work. W50–W53 have 14 posts each: the 7 `ig2` slots per week still need writing ("Scrivi i post mancanti").
- Formats ("rubriche") in `lib/social/formats.ts`: Il momento, Cosa intendono davvero, Prima e dopo, Come suoni, Il termometro, Rispondi tu, Parola trappola, 30 secondi per…, and reels Ripeti con me, Pronuncia trappola.
- Copy rules and anti-slop checks in `lib/engine/social.ts` (`SYSTEM`, `qcPost`). Engine memory = last 60 posts.
- **Art direction is binding: `docs/art-direction-social.md`.** Carousels in `components/social/Slides.tsx` (1080×1350, inline styles, exported with html-to-image; LinkedIn as PDF via pdf-lib). Reels drawn on canvas in `components/social/ReelPlayer.tsx` (1080×1920, MP4 via MediaRecorder). `*asterisks*` in copy = italic accent.
- Faces: none for now (founders' decision). Photos in `public/photos`, brand assets in `public/brand`.

## Rules for working on this project
- Quality bar: no content errors, no layout errors. After generating, check names, lengths, structure; after changing slides or reels, render them (Playwright from /tmp with `NODE_PATH=$(npm root -g)`) and look at them.
- Never echo secrets. Keys live only in Vercel env vars; the Studio's Impostazioni page must never print env values.
- Credits: Claude API (console.anthropic.com, separate from claude.ai plans) ≈ $0.55 per season pack, ≈ $0.07 per social post with Opus (Sonnet is half). ElevenLabs Starter = 30k credits/month: generate voices week by week, only for levels with an active group; content is reused by every group.
- Commit messages end with the attribution lines the session asks for. Push to `main` deploys to Vercel.

## Validation (priority until 11 Jan 2027)
- Window 3 Dec 2026 → 10 Jan 2027, decision Mon 11 Jan with the thresholds in `docs/validazione/piano-30-giorni.md`. Deciding metric: paying "Gruppo fondatori" members (GO ≥ 12).
- Do only work that helps sell or deliver in this window. Proposed: move the 14 Jan Open Talk to Thu 7 Jan (needs the founders' OK, then update `data/sessions.ts`).
- Every decision goes as one line in the scoreboard's decisions log.

## State (2 Dec 2026) and next steps
- Season 1: all 16 packs written with Nadia & Tomas, status **draft** → the founders review and press "Segna come rivista". All 16 voices generated with Flash v2.5 (episodes 4–7 min); exercises upgraded to 9 per week.
- Social: weeks 2026-W50 → W53 complete (56 posts, 12 reels), all in draft, layout checked (no overflow). All 12 reel voices generated; download each video from the Studio with "Registra e scarica il video".
- Closing slides/reel outros invite to the club concretely ("Allenati dal vivo, con un piccolo gruppo" + what the club is + Open Talk da 10 €), never a vague "conversation".
- Open: Instagram and LinkedIn pages not created yet; automatic publishing (needs IG business account + Facebook page, LinkedIn page; reels need server-side MP4 rendering to publish unattended, today the MP4 is recorded in the browser); domain; Stripe payments; Brevo emails (Monday link, Friday recap); Vercel Pro before taking money; `english-talks-editorial` skill is outdated (old pillars) and should be rewritten from this file and `docs/art-direction-social.md`.
