# English Talks — Studio

*Learn about what you love. Talk about it in English.*

Lo Studio è la redazione di English Talks: da un tema il motore AI produce ricerca con fonti verificate, il **percorso** per livello (articolo, podcast a due voci, vocabolario, esercizi, prep pack per la sessione) e i **contenuti social** (LinkedIn, carosello, reel, newsletter). Poi li controlla e li mette in calendario.

## Avvio in locale

```bash
npm install
cp .env.example .env.local   # inserisci ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

Al primo avvio `data/db.json` viene creato dai contenuti di esempio della settimana 49 (scritti a mano da fonti verificate e marcati come *esempio*).

## Come funziona il motore

| Passaggio | Cosa fa | File |
|---|---|---|
| Ricerca | Claude con web search trova 2–5 fonti recenti. Fatti e fonti con URL **non restituiti davvero dalla ricerca vengono scartati**. | `lib/engine/pipeline.ts` |
| Percorso | Per ogni livello (B1/B2/C1): articolo, podcast, vocabolario, espressioni, esercizi, prep pack. Solo fatti del brief. | `lib/engine/prompts.ts` |
| Social | Post LinkedIn, carosello (7–9 slide), reel (30–40 s), sezione newsletter. | |
| Controllo | Revisione del modello + controlli a regole: citazioni ≥ 15 parole, segnaposto, lunghezze. Un *bloccante* impedisce la programmazione. | `deterministicChecks` |

Regole editoriali (tono, fonti, format): `lib/engine/prompts.ts`, allineate alla skill `english-talks-editorial`.

## Stato delle integrazioni

| | Stato |
|---|---|
| Claude API | ✅ implementata (serve la chiave) |
| ElevenLabs (voci podcast e reel) | ✅ implementata, non ancora testata con una chiave reale. Senza chiave lo Studio usa un'anteprima con la voce del browser, segnalata come tale |
| Caroselli | ✅ resi in HTML a 1080×1350 ed esportati in PNG dal browser |
| Reel | Anteprima 9:16 con testo temporizzato e voce. **Export MP4: da fare** (rendering server, es. Remotion) |
| Pubblicazione social (Buffer / API Meta e LinkedIn) | **Da fare**: oggi gli elementi restano in calendario con stato Programmato / Bloccato |
| Newsletter (Brevo) | **Da fare** |
| Database | File JSON locale (`lib/store.ts`). **Prima del deploy serverless va sostituito con Supabase**: il resto dell'app usa solo le funzioni esportate da quel modulo |

## Struttura

```
app/studio/            schermate: Oggi, Temi, dettaglio tema, Calendario, Impostazioni
app/api/               route: temi, pipeline, audio, proposte, calendario, media
components/topic/      viste del tema: brief, percorso, podcast, social, carosello, reel, QC
lib/engine/            Claude client, prompt, schemi zod, pipeline, TTS
lib/store.ts           storage (da sostituire con Supabase)
lib/schedule.ts        slot settimanali, fuso Europe/Rome, regola delle 48 ore
data/seed.ts           contenuti di esempio
```

## Prossimi passi

1. Supabase (database, login del team, storage audio) + deploy su Vercel
2. Export MP4 dei reel
3. Pubblicazione: Buffer o API dirette, invio newsletter con Brevo, job programmato
4. Sito pubblico: landing, percorso per l'utente, prenotazione sessioni con Stripe
