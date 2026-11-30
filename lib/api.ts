import { NextResponse } from "next/server";
import { EngineError } from "./engine/claude";

export function errorResponse(err: unknown) {
  const message = err instanceof Error ? err.message : "Errore sconosciuto";
  const status = err instanceof EngineError ? 400 : 500;
  if (status === 500) console.error(err);
  return NextResponse.json({ error: message }, { status });
}
