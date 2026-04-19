// app/api/stripe/connect/callback/route.ts
// GET — appelé par Stripe après l'onboarding, vérifie et sauvegarde le statut

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { VerifierOnboardingTransporteur } from "@/paiements/usecases/VerifierOnboardingTransporteur";

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    if (!user) return NextResponse.redirect(`${siteUrl}/login`);

    const { onboarde } = await new VerifierOnboardingTransporteur(
      new PaiementRepositoryPrisma(),
    ).executer({ transporteurId: user.id });

    const param = onboarde ? "succes" : "incomplet";
    return NextResponse.redirect(`${siteUrl}/profil?stripe=${param}`);
  } catch (error) {
    console.error("[GET /api/stripe/connect/callback]", error);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    return NextResponse.redirect(`${siteUrl}/profil?stripe=erreur`);
  }
}
