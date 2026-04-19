// app/api/transporteur/reservation-rapide/route.ts
// PATCH — activer/désactiver la réservation rapide pour un transporteur

import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const schema = z.object({ activer: z.boolean() });

export async function PATCH(req: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const repo = new UtilisateurRepositoryPrisma();
    const utilisateur = await repo.trouverParId(user.id);
    if (!utilisateur || (utilisateur.role !== "CARRIER" && utilisateur.role !== "BOTH")) {
      return NextResponse.json({ error: "Accès interdit" }, { status: 403 });
    }

    const body = schema.safeParse(await req.json());
    if (!body.success) return NextResponse.json({ error: body.error.flatten() }, { status: 400 });

    await repo.activerReservationRapide(utilisateur.id, body.data.activer);

    return NextResponse.json({ reservationRapide: body.data.activer });
  } catch (error) {
    console.error("[PATCH /api/transporteur/reservation-rapide]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
