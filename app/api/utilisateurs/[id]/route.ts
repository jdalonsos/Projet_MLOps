// GET + PATCH /api/utilisateurs/:id — délègue aux use cases utilisateurs

import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "Non implémenté" }, { status: 501 });
}

export async function PATCH() {
  return NextResponse.json({ error: "Non implémenté" }, { status: 501 });
}
