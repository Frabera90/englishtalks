---
name: english-talks-social
description: Run English Talks' content machine for Instagram and LinkedIn (plan, write, check, render, publish a week of posts and reels) in the brand's voice and art direction. Use for any English Talks social media task.
---

# English Talks — social machine

Read `CLAUDE.md`, `docs/art-direction-social.md` and `docs/metodo-e-programma.md` first. Talk to the founders in Italian.

## What a week is
- 21 posts: Instagram, LinkedIn and a second Instagram carousel (`ig2`) every day. At most one post in three about the office: the rest covers money, travel and life abroad, wellbeing and sport, tech, culture, growth (positioning C, 6 Dec 2026). Instagram reels on Tuesday, Thursday, Saturday ("Ripeti con me", "Pronuncia trappola"); every other slot is a carousel from the format library (`lib/social/formats.ts`).
- The plan is deterministic per ISO week (`lib/social/plan.ts`): half the posts follow the club week's theme and move, half range across the six territories. Never two identical formats on consecutive days of a platform, at most two per week.

## Producing a week (Studio → Social, or the API)
1. Pick the week with the arrows and the club week in the menu, then "Scrivi i post mancanti". API: `POST /api/social/generate {week, slotId, clubWeek}` for each slot (`2026-W50-d2-ig`), two at a time. Social posts run on `CLAUDE_SOCIAL_MODEL` (Sonnet), about $0.035 each.
2. Reels: "Genera la voce" (`POST /api/social/posts/{id}/voice`, ElevenLabs with word timings, a few hundred credits each), then "Guarda" and "Registra e scarica il video" (MP4, recorded in the browser in real time).
3. Carousels: "Scarica PNG" for Instagram, "Scarica il PDF per LinkedIn" (LinkedIn carousels are documents).

## Quality gate (always, before telling the founders it's done)
- Every post: `qc` empty (no slop formulas, no emoji in slides, no hashtags on LinkedIn, cover hook ≤ 80 characters).
- Layout: for each slide, no `<p>` beyond the 1080×1350 frame (check `getBoundingClientRect` in the Studio page, or render with Playwright from /tmp with `NODE_PATH=$(npm root -g)` and look at the images).
- Content: English natural and correct for the situation, Italian explanations accurate, no repeated hooks or words from the last 60 posts, no politics, no real brands or people, no invented statistics.
- Closing slides and reel outros invite to the club concretely ("Allenati dal vivo, con un piccolo gruppo", what the club is, Open Talk gratuita).

## Voice and look (short version)
- A contemporary cultural brand, not an English school: curious, intelligent, warm, a little ironic. Situation first, never grammar first. Italian framing, English lines.
- `*asterisks*` = italic accent on 1–3 key words, preferably at the end of a line.
- Fraunces ExtraBold headlines, Fraunces Italic as accent, Manrope for explanations and labels; solid fills (warm white #F8F7F1, deep green #183C36, lime #B9ED72, lilac #E4DFFF, coral #FF806D); oversize commas and gestural marks attached to words; no cards, shadows, gradients, faces (for now).

## Publishing
Today the founders download the files and publish by hand. Automatic publishing needs an Instagram Business account linked to a Facebook page and a LinkedIn company page, then a scheduler connected to the Studio's "Approvato" status; reels need server-side MP4 rendering to be published unattended.
