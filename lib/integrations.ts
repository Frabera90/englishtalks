import "server-only";
import { isClaudeConfigured, MODEL } from "./engine/claude";
import { isTtsConfigured } from "./engine/tts";
import { isSupabaseConfigured, supabaseUrl } from "./storage/supabase";
import { instagramReady } from "./publish/instagram";
import { linkedinReady } from "./publish/linkedin";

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
      role: "Scrive, prepara e pubblica i post da solo (GitHub Actions)",
      connected: (process.env.AUTOMATION_TOKEN?.trim().length ?? 0) >= 24 && ["approved", "auto"].includes(process.env.SOCIAL_AUTOPILOT?.trim() ?? ""),
      detail: `Modo: ${process.env.SOCIAL_AUTOPILOT?.trim() || "off"} (off, approved, auto).`,
      envVars: ["SOCIAL_AUTOPILOT", "AUTOMATION_TOKEN"],
    },
    {
      key: "gmail",
      name: "Gmail",
      role: "Email automatiche: conferme, avvisi a voi, link della call, accesso iscritti",
      connected: Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD),
      detail: process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
        ? "Attivo: le email partono dal vostro Gmail."
        : "Non attivo: servono l'indirizzo Gmail e una \"password per le app\" di Google (Account Google → Sicurezza → Verifica in due passaggi → Password per le app).",
      envVars: ["GMAIL_USER", "GMAIL_APP_PASSWORD", "NOTIFY_EMAIL"],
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
