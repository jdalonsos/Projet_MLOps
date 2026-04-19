// app/api/stripe/connect/onboard/route.ts
// GET — démarre l'onboarding Stripe Connect Express pour le transporteur connecté

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { OnboarderTransporteur } from "@/paiements/usecases/OnboarderTransporteur";

export async function GET(req: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    const { url } = await new OnboarderTransporteur(new PaiementRepositoryPrisma()).executer({
      transporteurId: user.id,
      urlRetour: `${siteUrl}/profil?stripe=retour`,
      urlRafraichissement: `${siteUrl}/api/stripe/connect/onboard`,
    });

    return NextResponse.redirect(url);
  } catch (error) {
    console.error("[GET /api/stripe/connect/onboard]", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/profil?stripe=erreur`,
    );
  }
}
