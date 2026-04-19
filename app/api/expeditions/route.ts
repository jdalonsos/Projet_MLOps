// app/api/expeditions/route.ts
// GET  — lister les demandes OPEN de l'expéditeur connecté
// POST — publier une demande de transport (expéditeur uniquement)

import { NextResponse } from "next/server";

import { z } from "zod";

import { verifierLimite } from "@/commun/infrastructure/rateLimit";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { ExpeditionRepositoryPrisma } from "@/expeditions/infrastructure/ExpeditionRepositoryPrisma";
import { ListerDemandesExpediteur } from "@/expeditions/usecases/ListerDemandesExpediteur";
import { PublierDemandeTransport } from "@/expeditions/usecases/PublierDemandeTransport";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

async function getExpediteur() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const utilisateurRepo = new UtilisateurRepositoryPrisma();
  const utilisateur = await utilisateurRepo.trouverParId(user.id);
  if (!utilisateur || (utilisateur.role !== "SENDER" && utilisateur.role !== "BOTH")) return null;
  return utilisateur;
}

export async function GET() {
  try {
    const utilisateur = await getExpediteur();
    if (!utilisateur) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    const useCase = new ListerDemandesExpediteur(new ExpeditionRepositoryPrisma());
    const demandes = await useCase.executer(utilisateur.id);
    return NextResponse.json({ demandes }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/expeditions]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

const modeRemiseSchema = z.enum(["MAIN_PROPRE", "POINT_RELAIS"]);

const schemaDemande = z.object({
  villeDepart: z.string().min(2, "Ville de départ requise"),
  villeArrivee: z.string().min(2, "Ville d'arrivée requise"),
  date: z.coerce.date(),
  poidsKg: z.number().positive("Le poids doit être positif"),
  volumeM3: z.number().positive("Le volume doit être positif").optional(),
  description: z.string().optional(),
  modeRemise: modeRemiseSchema.default("MAIN_PROPRE"),
  pointRelaisRemiseId: z.string().uuid().optional(),
  modeLivraison: modeRemiseSchema.default("MAIN_PROPRE"),
  pointRelaisLivraisonId: z.string().uuid().optional(),
  conditionsAcceptees: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter les conditions d'expédition." }),
  }),
});

export async function POST(req: Request) {
  const limite = verifierLimite(req, "expeditions", 10, 60_000);
  if (!limite.ok) {
    return NextResponse.json(
      { error: "Trop de requêtes. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(limite.retryAfter) } },
    );
  }

  try {
    const utilisateur = await getExpediteur();
    if (!utilisateur) {
      return NextResponse.json(
        { error: "Seuls les expéditeurs peuvent publier une demande" },
        { status: 403 },
      );
    }

    const body = schemaDemande.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const useCase = new PublierDemandeTransport(new ExpeditionRepositoryPrisma());
    const demandeId = await useCase.executer({
      ...body.data,
      expediteurId: utilisateur.id,
    });

    return NextResponse.json({ id: demandeId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "POIDS_INVALIDE") {
        return NextResponse.json({ error: "Le poids doit être positif" }, { status: 400 });
      }
      if (error.message === "VOLUME_INVALIDE") {
        return NextResponse.json({ error: "Le volume doit être positif" }, { status: 400 });
      }
      if (error.message === "DATE_INVALIDE") {
        return NextResponse.json({ error: "La date doit être dans le futur" }, { status: 400 });
      }
      if (error.message === "POINT_RELAIS_REMISE_MANQUANT") {
        return NextResponse.json({ error: "Veuillez sélectionner un point relais de remise" }, { status: 400 });
      }
      if (error.message === "POINT_RELAIS_LIVRAISON_MANQUANT") {
        return NextResponse.json({ error: "Veuillez sélectionner un point relais de livraison" }, { status: 400 });
      }
    }
    console.error("[POST /api/expeditions]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
