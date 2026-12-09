# Pilota automatico social

La macchina che, da sola, **scrive** i post della settimana dopo, **prepara i file** (stessa grafica dello Studio) e li **pubblica** su Instagram e LinkedIn agli orari giusti. Costruita il 5 dicembre 2026, provata end-to-end in locale con un finto Instagram e un finto LinkedIn. Spenta finché non la accendete.

## Come funziona

- **Due pezzi separati (dal 9 dicembre 2026).** Le partenze pianificate di GitHub Actions arrivano con ore di ritardo o saltano (visto dal 6 al 9 dicembre: partenze tra 2 e 9 ore dopo l'orario), quindi GitHub non decide più l'ora di uscita.
- **GitHub Actions prepara** (`.github/workflows/social-autopilot.yml`, script `scripts/autopilot/run.mjs`): parte ogni 3 ore circa e a ogni modifica su `main`, chiede al sito cosa fare (`/api/automation/social`), **scrive** i post mancanti della settimana in corso e della successiva (fino a 8 per passaggio, con la voce per i reel; servono crediti Anthropic ed ElevenLabs) e **prepara i file** dei post approvati in uscita nelle prossime 40 ore, aprendo `/render/social/<id>` in un browser vero: slide JPEG (Instagram), PDF (LinkedIn), reel registrato e convertito in MP4 con ffmpeg. I file vanno nel bucket `media` di Supabase.
- **Il sito pubblica** (`vercel.json` → `/api/cron/social`): Vercel Cron lo chiama tre volte al giorno (07:00, 14:00, 17:00 UTC: sul piano Hobby la chiamata arriva in un momento qualsiasi di quell'ora, cioè 08–09, 15–16, 18–19 a Roma d'inverno, un'ora dopo d'estate). Pubblica con le API ufficiali i post approvati con i file pronti e arrivati all'ora di uscita, o che ci arrivano entro 30 minuti: Instagram (carosello o reel, con attesa dell'elaborazione) e LinkedIn (documento PDF). Nello Studio, sotto ogni post: quando esce, oppure "Pubblicato" con il link.
- **Il sito avvia anche la preparazione dei file** (dal 9 dicembre sera): la pianificazione di GitHub può restare ferma per molte ore (il 9 dicembre 17 ore senza partenze), quindi ogni chiamata di Vercel Cron, dopo aver pubblicato, fa partire il lavoro di GitHub (`workflow_dispatch`). Serve `GITHUB_DISPATCH_TOKEN` su Vercel: token GitHub "fine-grained" limitato a questo repository, permesso **Actions: Read and write**. Nello Studio → Social il riquadro del pilota automatico segnala in rosso i post approvati delle prossime 30 ore ancora senza file.
- Accesso alla chiamata del cron: `CRON_SECRET` su Vercel se c'è (Vercel lo manda da solo), altrimenti solo lo user agent di Vercel Cron; la chiamata pubblica soltanto post approvati arrivati (o a meno di 30 minuti) dall'ora di uscita.

Orari di uscita: Instagram 08:30 (primo post) e 18:30 (secondo), LinkedIn 15:30, ciascuno tra mezz'ora prima e mezz'ora dopo (dal 7 dicembre: gli studi 2026 danno il pomeriggio come fascia migliore su LinkedIn). Un post più vecchio di 30 ore viene saltato, non pubblicato fuori giornata.

## I tre modi (`SOCIAL_AUTOPILOT` su Vercel)

| Modo | Cosa fa |
|---|---|
| `off` (predefinito) | Niente. |
| `approved` | Scrive da solo; pubblica **solo i post che avete approvato** nello Studio. Per cominciare. |
| `auto` | Scrive e pubblica da solo. I post con avvisi del controllo qualità aspettano la vostra approvazione. |

I post approvati escono in tutti e due i modi. Per fermare tutto: `SOCIAL_AUTOPILOT=off` e redeploy.

Senza Instagram o LinkedIn collegati, il pilota prepara solo i file (prova a secco) e non pubblica nulla.

## Accenderlo: passo 1, il collegamento (10 minuti)

1. Create una parola d'ordine lunga e casuale (almeno 32 caratteri, per esempio dal gestore di password). Non scrivetela in chat.
2. **Vercel** → progetto → Settings → Environment Variables: `AUTOMATION_TOKEN` = quella parola, `SOCIAL_AUTOPILOT` = `approved`. Poi Redeploy.
3. **GitHub** → repository `Frabera90/englishtalks` → Settings → Secrets and variables → Actions:
   - Secret `AUTOMATION_TOKEN` = la stessa parola;
   - Variable `SITE_URL` = `https://englishtalks-zeta.vercel.app` (o il dominio, quando c'è).
4. GitHub → Actions → "Social autopilot" → Run workflow: deve finire in verde. Nello Studio → Social il riquadro "Pilota automatico" mostra "Collegamento con il runner attivo".

GitHub vi manda una email quando un passaggio non riesce.

## Passo 2: Instagram

1. Account Instagram **professionale** (Business), collegato a una **pagina Facebook** di English Talks.
2. Su developers.facebook.com create un'app di tipo Business, aggiungete Instagram ("API setup with Facebook login"), con permessi `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `business_management`. Per pubblicare sui vostri account basta che voi siate amministratori dell'app.
3. Ottenete un token della pagina di lunga durata e l'ID dell'account Instagram (`instagram_business_account`). Vi guido io passo passo quando siete lì.
4. Vercel: `INSTAGRAM_USER_ID` e `INSTAGRAM_ACCESS_TOKEN`. Redeploy.

## Passo 3: LinkedIn

1. **Pagina aziendale** LinkedIn (non profilo personale).
2. Su linkedin.com/developers create un'app collegata alla pagina e chiedete il prodotto **Community Management API**. LinkedIn la esamina: possono servire giorni o settimane, e chiede dati dell'attività (nome legale, sito, privacy). Chiedetela appena c'è la pagina.
3. Con l'accesso approvato: token con permesso `w_organization_social` e il numero della pagina.
4. Vercel: `LINKEDIN_ACCESS_TOKEN` e `LINKEDIN_ORG_ID`. Redeploy.

Il token LinkedIn scade dopo circa 60 giorni: quando scade, lo Studio mostra l'errore sotto il post e va rinnovato. Se LinkedIn non concede l'accesso, i post LinkedIn restano da pubblicare a mano (PDF dallo Studio) e Instagram va avanti da solo.

## Costi

- Scrittura: circa 3 $ al mese di crediti Anthropic (Sonnet).
- Voci dei reel: 3 reel a settimana su ElevenLabs.
- GitHub Actions: circa 90 passaggi al mese da pochi minuti, dentro il gratuito.
- Instagram e LinkedIn: gratis.

## Per chi lavora sul codice

- Regole condivise: `lib/social/autopilot.ts` (orari, modi, chi può uscire). Decisioni e pubblicazione: `lib/social/autopilotServer.ts`, `lib/publish/instagram.ts`, `lib/publish/linkedin.ts`.
- Il token apre solo `/api/automation/*` e `/render/*` (`middleware.ts`), non il resto dello Studio.
- Prova in locale: avviate il sito con `AUTOMATION_TOKEN` e `SOCIAL_AUTOPILOT`, poi `SITE_URL=http://localhost:3000 AUTOMATION_TOKEN=… NOW=<data ISO> node scripts/autopilot/run.mjs` (Playwright e ffmpeg installati). `INSTAGRAM_GRAPH_HOST` e `LINKEDIN_API_BASE` accettano un indirizzo completo per provare contro un server finto.
- Modificare testo o contenuto di un post cancella i file preparati, che vengono rifatti al passaggio successivo.
