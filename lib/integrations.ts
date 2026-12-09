import "server-only";
import { isClaudeConfigured, MODEL } from "./engine/claude";
import { isTtsConfigured } from "./engine/tts";
import { isSupabaseConfigured, supabaseUrl } from "./storage/supabase";
import { instagramReady } from "./publish/instagram";
import { linkedinReady } from "./publish/linkedin";
import { mailerReady, mailerSender } from "./mailer";
import { notionReady } from "./notion";

export interface IntegrationStatus {
  key: string;
  name: string;
  role: string;
  connected: boolean;
  detail: string;
  envVars: string[];
}

/** Never echoes the value unless it is clearly a public project URL. */
function supabaseUrlHint() {
  const url = supabaseUrl();
  if (/^https:\/\/[a-z0-9]{10,}\.supabase\.co$/i.test(url)) return `Dati e audio salvati su Supabase (${url}).`;
  return "SUPABASE_URL non sembra un indirizzo di progetto (https://<id>.supabase.co): controlla il valore su Vercel.";
}

export function integrationStatus(): IntegrationStatus[] {
  return [
    {
      key: "supabase",
      name: "Supabase",
      role: "Database e archivio audio",
      connected: isSupabaseConfigured(),
      detail: isSupabaseConfigured() ? supabaseUrlHint() : "Ora i dati sono in un file locale: va bene per provare, non per andare online.",
      envVars: ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"],
    },
    {
      key: "claude",
      name: "Claude API",
      role: "Ricerca, scrittura, controllo qualità",
      connected: isClaudeConfigured(),
      detail: isClaudeConfigured() ? `Modello: ${MODEL}` : "Senza chiave la generazione è disattivata.",
      envVars: ["ANTHROPIC_API_KEY", "CLAUDE_MODEL"],
    },
    {
      key: "elevenlabs",
      name: "ElevenLabs",
      role: "Voci di podcast e reel",
      connected: isTtsConfigured(),
      detail: isTtsConfigured() ? "Due voci configurate (host e ospite)." : "Senza chiave: anteprima con la voce del browser.",
      envVars: ["ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_HOST", "ELEVENLABS_VOICE_GUEST"],
    },
    {
      key: "instagram",
      name: "Instagram",
      role: "Pubblicazione automatica di caroselli e reel",
      connected: instagramReady(),
      detail: instagramReady() ? "Account collegato: il pilota automatico può pubblicare." : "Non collegato: il pilota automatico prepara solo i file. Guida: docs/social-autopilot.md.",
      envVars: ["INSTAGRAM_USER_ID", "INSTAGRAM_ACCESS_TOKEN"],
    },
    {
      key: "linkedin",
      name: "LinkedIn",
      role: "Pubblicazione automatica sulla pagina aziendale",
      connected: linkedinReady(),
      detail: linkedinReady() ? "Pagina collegata: il pilota automatico può pubblicare." : "Non collegata: serve l'accesso alle API di LinkedIn per le pagine. Guida: docs/social-autopilot.md.",
      envVars: ["LINKEDIN_ACCESS_TOKEN", "LINKEDIN_ORG_ID"],
    },
    {
      key: "autopilot",
      name: "Pilota automatico social",
      role: "Prepara i file (GitHub Actions) e pubblica agli orari dei post (Vercel Cron)",
      connected: (process.env.AUTOMATION_TOKEN?.trim().length ?? 0) >= 24 && ["approved", "auto"].includes(process.env.SOCIAL_AUTOPILOT?.trim().toLowerCase() ?? ""),
      detail: `Modo: ${process.env.SOCIAL_AUTOPILOT?.trim().toLowerCase() || "off"} (off, approved, auto).`,
      envVars: ["SOCIAL_AUTOPILOT", "AUTOMATION_TOKEN"],
    },
    {
      key: "gmail",
      name: "Email",
      role: "Email automatiche: conferme, avvisi a voi, link della call, accesso iscritti",
      connected: mailerReady(),
      detail: mailerReady()
        ? `Attivo: le email partono da ${mailerSender()?.address} (${mailerSender()?.via}).`
        : "Non attivo: servono SMTP_USER (info@englishtalks.it), SMTP_PASSWORD (la password della casella) e SMTP_HOST (smtps.aruba.it).",
      envVars: ["SMTP_USER", "SMTP_PASSWORD", "SMTP_HOST", "SMTP_PORT", "NOTIFY_EMAIL"],
    },
    {
      key: "notion",
      name: "Notion (CRM di Antonio)",
      role: "Ogni richiesta dal sito diventa una scheda in Persone; le prenotazioni anche in Sessioni e Presenze",
      connected: notionReady(),
      detail: notionReady()
        ? "Collegato. Per copiare anche le richieste arrivate prima: POST /api/notion/backfill (si può rifare, non crea doppioni)."
        : "Non collegato: crea un'integrazione interna su notion.so/profile/integrations, condividi con lei la pagina \"English Talks – CRM\" e metti il token su Vercel come NOTION_TOKEN.",
      envVars: ["NOTION_TOKEN"],
    },
    {
      key: "brevo",
      name: "Brevo",
      role: "Newsletter The English Brief",
      connected: false,
      detail: "Invio newsletter non ancora implementato.",
      envVars: ["BREVO_API_KEY"],
    },
  ];
}
