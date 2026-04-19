// app/api/reservations/route.ts
// POST — créer une réservation PENDING (expéditeur uniquement)

import { NextResponse } from "next/server";

import { Prisma } from "@prisma/client";
import { z } from "zod";

import { verifierLimite } from "@/commun/infrastructure/rateLimit";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { NotificationReservationService } from "@/reservations/infrastructure/NotificationReservationService";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { ReserverTrajet } from "@/reservations/usecases/ReserverTrajet";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const schemaReservation = z.object({
  trajetId: z.string().uuid("ID trajet invalide"),
  demandeId: z.string().uuid("ID demande invalide"),
});

export async function POST(req: Request) {
  const limite = verifierLimite(req, "reservations", 20, 60_000);
  if (!limite.ok) {
    return NextResponse.json(
      { error: "Trop de requêtes. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(limite.retryAfter) } },
    );
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const utilisateurRepo = new UtilisateurRepositoryPrisma();
    const utilisateur = await utilisateurRepo.trouverParId(user.id);
    if (!utilisateur || (utilisateur.role !== "SENDER" && utilisateur.role !== "BOTH")) {
      return NextResponse.json(
        { error: "Seuls les expéditeurs peuvent réserver un trajet" },
        { status: 403 },
      );
    }

    const body = schemaReservation.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const repo = new ReservationRepositoryPrisma();
    const useCase = new ReserverTrajet(repo);
    const reservationId = await useCase.executer({
      trajetId: body.data.trajetId,
      demandeId: body.data.demandeId,
      expediteurId: utilisateur.id,
    });

    // Notification email non-bloquante
    const trajet = await repo.trouverInfoTrajet(body.data.trajetId);
    if (trajet) {
      const notif = new NotificationReservationService();
      notif
        .notifierNouvelleReservation({
          trajet,
          expediteurPrenom: utilisateur.prenom,
          expediteurNom: utilisateur.nom,
        })
        .catch((err: unknown) => console.error("[Notification réservation]", err));
    }

    return NextResponse.json({ id: reservationId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      const messagesErreur: Record<string, [string, number]> = {
        TRAJET_INTROUVABLE: ["Trajet introuvable", 404],
        TRAJET_NON_DISPONIBLE: ["Ce trajet n'est plus disponible", 409],
        DEMANDE_INTROUVABLE: ["Demande introuvable", 404],
        DEMANDE_NON_AUTORISEE: ["Cette demande ne vous appartient pas", 403],
        CAPACITE_INSUFFISANTE: ["La capacité du trajet est insuffisante pour cette demande", 409],
      };
      const mapped = messagesErreur[error.message];
      if (mapped) {
        return NextResponse.json({ error: mapped[0] }, { status: mapped[1] });
      }
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Une réservation existe déjà pour ce trajet et cette demande" },
        { status: 409 },
      );
    }
    console.error("[POST /api/reservations]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
