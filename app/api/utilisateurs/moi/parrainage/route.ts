// app/api/utilisateurs/moi/parrainage/route.ts
// GET — retourne (et génère si absent) le code de parrainage + le nombre de filleuls

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { ObtenirStatistiquesParrainage } from "@/utilisateurs/usecases/ObtenirStatistiquesParrainage";

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://truckmi.fr";

    const stats = await new ObtenirStatistiquesParrainage(
      new UtilisateurRepositoryPrisma(),
    ).executer({ utilisateurId: user.id, siteUrl });

    return NextResponse.json(stats);
  } catch (error) {
    console.error("[GET /api/utilisateurs/moi/parrainage]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
