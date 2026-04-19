// app/api/stripe/solde/route.ts
// GET — retourne le solde Stripe Connect du transporteur connecté

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { ObtenirSoldeTransporteur } from "@/paiements/usecases/ObtenirSoldeTransporteur";

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const solde = await new ObtenirSoldeTransporteur(new PaiementRepositoryPrisma()).executer(
      user.id,
    );

    if (!solde) {
      return NextResponse.json({ error: "Compte Stripe non activé" }, { status: 404 });
    }

    return NextResponse.json(solde);
  } catch (error) {
    console.error("[GET /api/stripe/solde]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
