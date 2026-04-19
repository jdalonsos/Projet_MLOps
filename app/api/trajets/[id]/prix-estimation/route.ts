// app/api/trajets/[id]/prix-estimation/route.ts
// GET ?poidsKg=X&volumeM3=Y — estimation de prix proportionnel pour une réservation (authentifié)

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { CalculerPrixReservation } from "@/reservations/usecases/CalculerPrixReservation";

export async function GET(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const poidsKgRaw = searchParams.get("poidsKg");
    const volumeM3Raw = searchParams.get("volumeM3");

    if (!poidsKgRaw) {
      return NextResponse.json({ error: "poidsKg requis" }, { status: 400 });
    }

    const poidsKg = parseFloat(poidsKgRaw);
    const volumeM3 = volumeM3Raw ? parseFloat(volumeM3Raw) : undefined;

    if (isNaN(poidsKg) || poidsKg <= 0) {
      return NextResponse.json({ error: "poidsKg invalide" }, { status: 400 });
    }
    if (volumeM3 !== undefined && (isNaN(volumeM3) || volumeM3 <= 0)) {
      return NextResponse.json({ error: "volumeM3 invalide" }, { status: 400 });
    }

    const trajet = await new ReservationRepositoryPrisma().trouverInfoTrajet(params.id);
    if (!trajet) {
      return NextResponse.json({ error: "Trajet introuvable" }, { status: 404 });
    }

    const estimation = new CalculerPrixReservation().executer({
      prixEuros: trajet.prixEuros,
      capaciteKgTotale: trajet.capaciteKg,
      capaciteM3Totale: trajet.capaciteM3,
      poidsKgReserve: poidsKg,
      volumeM3Reserve: volumeM3,
    });

    return NextResponse.json(estimation);
  } catch (error) {
    console.error("[GET /api/trajets/[id]/prix-estimation]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
