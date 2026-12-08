# Art direction: English Talks carousels

Permanent rules for every carousel (Instagram 1080×1350, LinkedIn documents). The renderer in
`components/social/Slides.tsx` implements them; the content engine writes copy that fits them.

English Talks must look like a contemporary cultural brand: intelligent, warm, recognisable.
Never like an English school, a Canva template or an AI-generated infographic.
**Every carousel must look designed by a graphic designer, not assembled from UI components.
Consistency comes from the visual identity, not from repeating the same layout.**

## Typography
- Fraunces Bold / ExtraBold for headlines.
- Fraunces Italic to stress a word or an expression, never whole paragraphs.
- Manrope for explanations, numbering, labels and CTAs.
- Large headlines that take a real share of the composition.
- Sharp hierarchy: title, quote and explanation must look clearly different. No tiny text, no awkward line breaks.

## Layout
- 1080 × 1350 px. Consistent margins and grid, variable compositions.
- Alternate typographic slides, slides with oversize shapes and, when relevant, photographic slides.
- Negative space is intentional, never leftover emptiness in the middle.
- Every slide works as a standalone poster.
- Logo and numbering small, discreet and always in the same place.

## Colour
Warm white #F8F7F1 · Deep green #183C36 · Lime #B9ED72 · Lilac #E4DFFF · Coral #FF806D.
Not every colour in every carousel.

## Graphic language
- Oversize typographic commas, also cropped by the edges.
- Flat organic shapes, no 3D effects.
- Gestural underlines that stress a concept.
- Human, spontaneous, warm, contemporary photographs (no faces for now).
- Graphic elements relate to the content (they mark a word, answer a question, carry the quote), never random decoration.

## Avoid → prefer
| Avoid | Prefer |
|---|---|
| Rounded cards with shadows | Free typographic compositions |
| Gradients and glow | Solid colours |
| Too many pill labels | Small typographic labels |
| Italic everywhere | Italic as an accent |
| Random decorations | Shapes integrated in the composition |
| Identical slides | Visual rhythm and variation |
| Tiny text | Instantly readable on a phone |
| Generic template icons | Proprietary graphic language |
| English-school copy | Curious, intelligent, ironic tone |
| Generic sales CTAs | A clear, concrete invitation to the club ("Allenati dal vivo, con un piccolo gruppo" + what the club is + la prima sessione è gratis) |

## Content rules (decided 8 Dec 2026)
- **The test for every post:** has anyone aged 25–45 lived it, or will they, whether they work in a bank, a hospital or an agency? Yes to interviews, "So, what do you do?", the first day, the boss's feedback, asking for a raise, a colleague who gets your name wrong. No to job-specific operations: demos, bugs, supplier quotes, invoices, B2B clients, chatbots and pilots.
- **Instagram** (both carousel slots and reels): everyday life, travel, living abroad, friends, and the work moments everyone lives. **LinkedIn**: work, but the people side (career, meetings, relationships), never the technical or operational side.
- The common thread is not the topic but the feeling: *in Italian you'd know what to say; in English it sounds wrong*. Light or serious, every post solves that.
- Never say or imply the club is already running ("questa settimana al club…", "nei nostri gruppi", "una partecipante…") and never invent member stories. When real groups exist, use real quotes only with permission.
- Don't tie posts to a club "theme of the week" unless that theme is really on the calendar (`data/weeklyTopics.ts`).
