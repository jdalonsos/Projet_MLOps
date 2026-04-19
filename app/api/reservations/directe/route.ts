// app/api/reservations/directe/route.ts
// Réservation directe — crée ShipmentRequest + Booking en une seule transaction

import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { CalculerPrixReservation } from "@/reservations/usecases/CalculerPrixReservation";
import { ReserverDirectement } from "@/reservations/usecases/ReserverDirectement";
import { ValiderAcceptationConditions } from "@/reservations/usecases/ValiderAcceptationConditions";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const schema = z.object({
  trajetId: z.string().uuid(),
  poidsKg: z.number().positive(),
  volumeM3: z.number().positive().optional(),
  description: z.string().max(500).optional(),
  modeRemise: z.enum(["MAIN_PROPRE", "POINT_RELAIS"]),
  pointRelaisRemiseId: z.string().uuid().optional(),
  modeLivraison: z.enum(["MAIN_PROPRE", "POINT_RELAIS"]),
  pointRelaisLivraisonId: z.string().uuid().optional(),
  conditionsAcceptees: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter les conditions d'expédition." }),
  }),
});

export async function POST(req: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
    if (!utilisateur || (utilisateur.role !== "SENDER" && utilisateur.role !== "BOTH")) {
      return NextResponse.json({ error: "Accès interdit" }, { status: 403 });
    }

    const body = schema.safeParse(await req.json());
    if (!body.success) return NextResponse.json({ error: body.error.flatten() }, { status: 400 });

    // Récupérer les infos du trajet pour connaître les villes et la date
    const reservationRepo = new ReservationRepositoryPrisma();
    const trajet = await reservationRepo.trouverInfoTrajet(body.data.trajetId);
    if (!trajet || trajet.statut !== "OPEN") {
      return NextResponse.json({ error: "Trajet indisponible" }, { status: 409 });
    }

    // Calcul du prix proportionnel côté serveur — la valeur affichée côté client est indicative
    const prixCalcule = new CalculerPrixReservation().executer({
      prixEuros: trajet.prixEuros,
      capaciteKgTotale: trajet.capaciteKg,
      capaciteM3Totale: trajet.capaciteM3,
      poidsKgReserve: body.data.poidsKg,
      volumeM3Reserve: body.data.volumeM3,
    });

    const resultat = await new ReserverDirectement(reservationRepo).executer({
      trajetId: body.data.trajetId,
      expediteurId: utilisateur.id,
      villeDepart: trajet.villeDepart,
      villeArrivee: trajet.villeArrivee,
      date: trajet.date,
      poidsKg: body.data.poidsKg,
      volumeM3: body.data.volumeM3,
      description: body.data.description,
      modeRemise: body.data.modeRemise,
      pointRelaisRemiseId: body.data.pointRelaisRemiseId,
      modeLivraison: body.data.modeLivraison,
      pointRelaisLivraisonId: body.data.pointRelaisLivraisonId,
      prixCalculeEuros: prixCalcule.prixEuros,
    });

    // Horodatage côté serveur — ne jamais faire confiance à une date envoyée par le client
    await new ValiderAcceptationConditions(reservationRepo).executer({
      bookingId: resultat.reservationId,
      expediteurId: utilisateur.id,
    });

    return NextResponse.json(resultat, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur serveur";
    if (message === "Trajet indisponible" || message === "Capacité insuffisante") {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    console.error("[POST /api/reservations/directe]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
