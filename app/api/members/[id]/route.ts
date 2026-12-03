import { NextResponse } from "next/server";
import { deleteMember } from "@/lib/store";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await deleteMember((await params).id);
  return NextResponse.json({ ok: true });
}
