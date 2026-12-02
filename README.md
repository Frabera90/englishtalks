# English Talks — Studio

> Contesto completo del progetto, decisioni e stato: vedi `CLAUDE.md`.

*Learn about what you love. Talk about it in English.*

Lo Studio è la redazione di English Talks: da un tema il motore AI produce ricerca con fonti verificate, il **percorso** per livello (articolo, podcast a due voci, vocabolario, esercizi, prep pack per la sessione) e i **contenuti social** (LinkedIn, carosello, reel, newsletter). Poi li controlla e li mette in calendario.

## Avvio in locale

```bash
npm install
cp .env.example .env.local   # inserisci ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

### Con Supabase

1. Crea un progetto su supabase.com
2. SQL editor → incolla ed esegui `supabase/migrations/001_init.sql`
3. In `.env.local` imposta `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` (Project settings → API). La service role key resta solo sul server.
4. Al primo avvio il database vuoto viene riempito con i contenuti di esempio.

Al primo avvio `data/db.json` viene creato dai contenuti di esempio della settimana 49 (scritti a mano da fonti verificate e marcati come *esempio*).

## Messa online (Vercel + Supabase)

1. **Supabase**: SQL editor → esegui in ordine `supabase/migrations/001_init.sql`, `002_leads.sql`, `003_week_packs.sql`, `004_social_posts.sql`.
2. **Vercel**: importa il repository da GitHub (framework Next.js, nessuna modifica alle impostazioni).
3. In Vercel → Settings → Environment Variables imposta:

| Variabile | Dove la trovi |
|---|---|
| `STUDIO_PASSWORD` | la scegliete voi: è la password dello Studio |
| `STUDIO_SECRET` | una stringa lunga e casuale (es. 40 caratteri) |
| `SUPABASE_URL` | Supabase → Project settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project settings → API → service_role (segreta, solo server) |
| `ANTHROPIC_API_KEY` | console.anthropic.com → API keys |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_HOST`, `ELEVENLABS_VOICE_GUEST` | facoltative, per le voci (host = voce femminile, guest = voce maschile) |
| `ELEVENLABS_MODEL` | facoltativa: predefinito `eleven_flash_v2_5` (metà crediti); `eleven_multilingual_v2` per la qualità massima |

4. Redeploy. Il sito pubblico è su `/`, lo Studio su `/studio` (chiede la password).

Senza `STUDIO_PASSWORD`, online lo Studio resta chiuso. In locale, senza password, è aperto.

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
| Reel | Anteprima 9:16 e **export video 1080×1920 nel browser** (canvas + MediaRecorder, con la voce generata se c'è). H.264 MP4 su Chrome desktop aggiornato, altrimenti WebM |
| Pubblicazione social (Buffer / API Meta e LinkedIn) | **Da fare**: oggi gli elementi restano in calendario con stato Programmato / Bloccato |
| Newsletter (Brevo) | **Da fare** |
| Database | Supabase se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` sono impostate (schema in `supabase/migrations/001_init.sql`, audio nel bucket `media`); altrimenti file JSON locale. L'adapter Supabase è scritto ma **non ancora provato su un progetto reale** |

## Struttura

```
app/studio/            schermate: Oggi, Temi, dettaglio tema, Calendario, Impostazioni
app/api/               route: temi, pipeline, audio, proposte, calendario, media
components/topic/      viste del tema: brief, percorso, podcast, social, carosello, reel, QC
lib/engine/            Claude client, prompt, schemi zod, pipeline, TTS
lib/store.ts           storage: sceglie Supabase o file locale
lib/storage/           adapter local e supabase
lib/reelVideo.ts       rendering video dei reel nel browser
supabase/migrations/   schema del database
lib/schedule.ts        slot settimanali, fuso Europe/Rome, regola delle 48 ore
data/seed.ts           contenuti di esempio
```

## Prossimi passi

1. Creare il progetto Supabase, eseguire la migration, deploy su Vercel; login del team
2. Pubblicazione: Buffer o API dirette, invio newsletter con Brevo, job programmato
3. Sito pubblico: landing, percorso per l'utente, prenotazione sessioni con Stripe

## Il programma (stagioni e settimane)

- `data/curriculum.ts`: le 3 stagioni da 8 settimane (tema + mossa di conversazione). È l'unica fonte per landing, Studio e documento.
- Studio → **Percorsi**: per ogni settimana e livello (B1, B2) genera il pacchetto completo (audio, kit di frasi, errori tipici, esercizi, domande, guida del tutor, schede ruolo) e prepara i riepiloghi personali dagli appunti del tutor.
- `/settimana/<id>` (es. `/settimana/s1-w3-b2`): la pagina che riceve il partecipante. Visibile solo quando la settimana è segnata come rivista.
- Su Supabase serve la migrazione `supabase/migrations/003_week_packs.sql`.
