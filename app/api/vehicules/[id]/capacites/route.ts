// app/api/vehicules/[id]/capacites/route.ts
// GET — retourne capaciteKgMax et capaciteM3Max du véhicule (appartenant au transporteur connecté)
// Sécurité IDOR : vérifie que le véhicule appartient bien à l'utilisateur connecté

import { NextResponse } from "next/server";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { VehiculeRepositoryPrisma } from "@/utilisateurs/infrastructure/VehiculeRepositoryPrisma";
import { ObtenirCapacitesVehicule } from "@/utilisateurs/usecases/ObtenirCapacitesVehicule";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const capacites = await new ObtenirCapacitesVehicule(new VehiculeRepositoryPrisma()).executer({
      vehiculeId: params.id,
      transporteurId: user.id,
    });

    if (!capacites) {
      return NextResponse.json({ error: "Véhicule introuvable" }, { status: 404 });
    }

    return NextResponse.json(capacites);
  } catch (error) {
    console.error("[GET /api/vehicules/[id]/capacites]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
