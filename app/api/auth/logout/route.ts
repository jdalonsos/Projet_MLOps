// app/api/auth/logout/route.ts — Déconnexion Supabase
import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";

export async function POST() {
  const supabase = createClient();
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
