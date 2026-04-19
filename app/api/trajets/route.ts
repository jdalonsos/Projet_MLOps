// app/api/trajets/route.ts
// GET  /api/trajets — rechercher des trajets compatibles (public)
// POST /api/trajets — publier un trajet (transporteur uniquement)

import { NextResponse } from "next/server";

import { z } from "zod";

import { verifierLimite } from "@/commun/infrastructure/rateLimit";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { geocoderAdresse } from "@/commun/infrastructure/geocoder";
import { ExpeditionRepositoryPrisma } from "@/expeditions/infrastructure/ExpeditionRepositoryPrisma";
import { TrajetRepositoryPrisma } from "@/trajets/infrastructure/TrajetRepositoryPrisma";
import { NotificationMatchingService } from "@/trajets/infrastructure/NotificationMatchingService";
import { FiltrerTrajets } from "@/trajets/usecases/FiltrerTrajets";
import { PublierTrajet } from "@/trajets/usecases/PublierTrajet";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const schemaRecherche = z.object({
  depart: z.string().min(1),
  arrivee: z.string().min(1),
  date: z.coerce.date().optional(),
  poidsKg: z.coerce.number().positive().optional(),
  volumeM3: z.coerce.number().positive().optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = schemaRecherche.safeParse({
      depart: searchParams.get("depart"),
      arrivee: searchParams.get("arrivee"),
      date: searchParams.get("date") ?? undefined,
      poidsKg: searchParams.get("poidsKg") ?? undefined,
      volumeM3: searchParams.get("volumeM3") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
    }

    const useCase = new FiltrerTrajets(new TrajetRepositoryPrisma());
    const trajets = await useCase.executer({
      villeDepart: parsed.data.depart,
      villeArrivee: parsed.data.arrivee,
      dateMin: parsed.data.date,
      poidsMinKg: parsed.data.poidsKg,
      volumeMinM3: parsed.data.volumeM3,
    });

    return NextResponse.json({ trajets }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/trajets]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

const schemaPublierTrajet = z.object({
  adresseDepart: z.string().min(10, "Adresse de départ trop courte (min. 10 caractères)"),
  adresseArrivee: z.string().min(10, "Adresse d'arrivée trop courte (min. 10 caractères)"),
  date: z.coerce.date({ errorMap: () => ({ message: "Date invalide" }) }),
  capaciteKg: z.number().positive("La capacité kg doit être positive"),
  capaciteM3: z.number().positive("La capacité m³ doit être positive"),
  prixEuros: z.number().min(0, "Le prix ne peut pas être négatif"),
  description: z.string().optional(),
  vehiculeId: z.string().min(1, "Véhicule requis"),
});

export async function POST(req: Request) {
  const limite = verifierLimite(req, "trajets", 10, 60_000);
  if (!limite.ok) {
    return NextResponse.json(
      { error: "Trop de requêtes. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(limite.retryAfter) } },
    );
  }

  try {
    // Vérification authentification
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    // Vérification rôle transporteur
    const utilisateurRepo = new UtilisateurRepositoryPrisma();
    const utilisateur = await utilisateurRepo.trouverParId(user.id);
    if (!utilisateur || (utilisateur.role !== "CARRIER" && utilisateur.role !== "BOTH")) {
      return NextResponse.json(
        { error: "Seuls les transporteurs peuvent publier un trajet" },
        { status: 403 },
      );
    }

    // Validation Zod
    const body = schemaPublierTrajet.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    // Géocodage du point de départ pour le calcul de distance côté recherche
    const coords = await geocoderAdresse(body.data.adresseDepart);

    const useCase = new PublierTrajet(new TrajetRepositoryPrisma());
    const trajetId = await useCase.executer({
      ...body.data,
      transporteurId: user.id,
      latDepart: coords?.lat,
      lngDepart: coords?.lng,
    });

    // Matching automatique non-bloquant — notifie les expéditeurs avec demandes compatibles
    const villeDepart = body.data.adresseDepart.split(",").at(-1)?.trim() ?? body.data.adresseDepart;
    const villeArrivee = body.data.adresseArrivee.split(",").at(-1)?.trim() ?? body.data.adresseArrivee;
    new ExpeditionRepositoryPrisma()
      .trouverDemandesCompatibles({
        villeDepart,
        villeArrivee,
        capaciteKg: body.data.capaciteKg,
        capaciteM3: body.data.capaciteM3,
      })
      .then((destinataires) =>
        new NotificationMatchingService().notifierExpediteurs(destinataires, {
          villeDepart,
          villeArrivee,
          date: body.data.date,
          prixEuros: body.data.prixEuros,
        }),
      )
      .catch((e: unknown) => console.error("[Matching notification]", e));

    return NextResponse.json({ id: trajetId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CAPACITE_INVALIDE") {
        return NextResponse.json({ error: "La capacité doit être positive" }, { status: 400 });
      }
      if (error.message === "DATE_PASSEE") {
        return NextResponse.json({ error: "La date doit être dans le futur" }, { status: 400 });
      }
    }
    console.error("[POST /api/trajets]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
