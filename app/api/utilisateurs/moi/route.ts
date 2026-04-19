// app/api/utilisateurs/moi/route.ts
// DELETE /api/utilisateurs/moi — suppression définitive du compte (RGPD)

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { SupabaseAuthService } from "@/utilisateurs/infrastructure/SupabaseAuthService";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { SupprimerCompte } from "@/utilisateurs/usecases/SupprimerCompte";

export async function DELETE() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    await new SupprimerCompte(
      new UtilisateurRepositoryPrisma(),
      new SupabaseAuthService(),
    ).executer({ utilisateurId: user.id });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[DELETE /api/utilisateurs/moi]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
