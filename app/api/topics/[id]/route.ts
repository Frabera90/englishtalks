import { NextResponse } from "next/server";
import { deleteTopic } from "@/lib/store";
import { errorResponse } from "@/lib/api";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await deleteTopic((await params).id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
