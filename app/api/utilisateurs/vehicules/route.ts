// app/api/utilisateurs/vehicules/route.ts
// POST — ajouter un véhicule / GET — lister les véhicules du transporteur connecté

import { NextResponse } from "next/server";

import { z } from "zod";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { VehiculeRepositoryPrisma } from "@/utilisateurs/infrastructure/VehiculeRepositoryPrisma";
import { AjouterVehicule } from "@/utilisateurs/usecases/AjouterVehicule";
import { ListerVehicules } from "@/utilisateurs/usecases/ListerVehicules";

const schemaVehicule = z.object({
  type: z.enum(["CAR", "VAN", "TRUCK"], { errorMap: () => ({ message: "Type invalide" }) }),
  marque: z.string().min(1, "Marque requise"),
  modele: z.string().min(1, "Modèle requis"),
  immatriculation: z.string().min(1, "Immatriculation requise"),
  poidsMaxKg: z.number().positive("Le poids doit être positif"),
  volumeMaxM3: z.number().positive("Le volume doit être positif"),
});

async function getTransporteur() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const utilisateurRepo = new UtilisateurRepositoryPrisma();
  const utilisateur = await utilisateurRepo.trouverParId(user.id);
  if (!utilisateur || (utilisateur.role !== "CARRIER" && utilisateur.role !== "BOTH")) {
    return null;
  }
  return utilisateur;
}

export async function GET() {
  try {
    const utilisateur = await getTransporteur();
    if (!utilisateur) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const useCase = new ListerVehicules(new VehiculeRepositoryPrisma());
    const vehicules = await useCase.executer(utilisateur.id);

    return NextResponse.json({ vehicules }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/utilisateurs/vehicules]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const utilisateur = await getTransporteur();
    if (!utilisateur) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = schemaVehicule.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const useCase = new AjouterVehicule(new VehiculeRepositoryPrisma());
    const vehiculeId = await useCase.executer({
      ...body.data,
      proprietaireId: utilisateur.id,
    });

    return NextResponse.json({ id: vehiculeId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "CAPACITE_INVALIDE") {
      return NextResponse.json({ error: "Les capacités doivent être positives" }, { status: 400 });
    }
    console.error("[POST /api/utilisateurs/vehicules]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
