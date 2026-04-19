// app/api/stripe/checkout/route.ts
// POST — crée une session de paiement Stripe Checkout pour une réservation ACCEPTED

import { NextResponse } from "next/server";

import { z } from "zod";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { CreerSessionPaiement } from "@/paiements/usecases/CreerSessionPaiement";

const schema = z.object({
  reservationId: z.string().uuid(),
  transporteurId: z.string().uuid(),
  prixEuros: z.number().positive(),
  villeDepart: z.string().min(1),
  villeArrivee: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const body = schema.safeParse(await req.json());
    if (!body.success) return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    const { url } = await new CreerSessionPaiement(new PaiementRepositoryPrisma()).executer({
      ...body.data,
      siteUrl,
    });

    return NextResponse.json({ url });
  } catch (error) {
    if (error instanceof Error && error.message === "TRANSPORTEUR_NON_ONBOARDE") {
      return NextResponse.json(
        { error: "Le transporteur n'a pas encore activé les paiements" },
        { status: 422 },
      );
    }
    console.error("[POST /api/stripe/checkout]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
