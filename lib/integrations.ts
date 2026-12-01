import "server-only";
import { isClaudeConfigured, MODEL } from "./engine/claude";
import { isTtsConfigured } from "./engine/tts";
import { isSupabaseConfigured, supabaseUrl } from "./storage/supabase";

export interface IntegrationStatus {
  key: string;
  name: string;
  role: string;
  connected: boolean;
  detail: string;
  envVars: string[];
}

export function integrationStatus(): IntegrationStatus[] {
  return [
    {
      key: "supabase",
      name: "Supabase",
      role: "Database e archivio audio",
      connected: isSupabaseConfigured(),
      detail: isSupabaseConfigured() ? `Dati e audio salvati su Supabase. Indirizzo usato: ${supabaseUrl()}` : "Ora i dati sono in un file locale: va bene per provare, non per andare online.",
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
      key: "buffer",
      name: "Buffer",
      role: "Pubblicazione LinkedIn e Instagram",
      connected: false,
      detail: "Connettore di pubblicazione non ancora implementato: i contenuti restano in calendario.",
      envVars: ["BUFFER_ACCESS_TOKEN"],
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
