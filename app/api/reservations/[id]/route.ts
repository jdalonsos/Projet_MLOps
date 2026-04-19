// app/api/reservations/[id]/route.ts
// PATCH — changer le statut d'une réservation (accepter / refuser / livrer / annuler)

import { NextResponse } from "next/server";

import { z } from "zod";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { RembourserPaiement } from "@/paiements/usecases/RembourserPaiement";
import { NotificationReservationService } from "@/reservations/infrastructure/NotificationReservationService";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { AccepterReservation } from "@/reservations/usecases/AccepterReservation";
import { AnnulerReservation } from "@/reservations/usecases/AnnulerReservation";
import { MarquerLivre } from "@/reservations/usecases/MarquerLivre";
import { RefuserReservation } from "@/reservations/usecases/RefuserReservation";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

const schemaAction = z.object({
  action: z.enum(["ACCEPTER", "REFUSER", "LIVRER", "ANNULER"]),
});

const ERREURS: Record<string, [string, number]> = {
  RESERVATION_INTROUVABLE: ["Réservation introuvable", 404],
  NON_AUTORISE: ["Vous n'êtes pas autorisé à effectuer cette action", 403],
  STATUT_INVALIDE: ["Cette action n'est pas possible avec le statut actuel", 409],
};

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
    if (!utilisateur)
      return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 401 });

    const body = schemaAction.safeParse(await req.json());
    if (!body.success) return NextResponse.json({ error: "Action invalide" }, { status: 400 });

    const repo = new ReservationRepositoryPrisma();
    const notif = new NotificationReservationService();
    const { action } = body.data;

    if (action === "ACCEPTER") {
      await new AccepterReservation(repo).executer({
        reservationId: params.id,
        transporteurId: utilisateur.id,
      });
      const detail = await repo.trouverDetail(params.id);
      if (detail) {
        notif
          .notifierAcceptation(
            detail.demande.expediteur.email,
            detail.demande.expediteur.prenom,
            detail.trajet.villeDepart,
            detail.trajet.villeArrivee,
          )
          .catch((e: unknown) => console.error("[Notif acceptation]", e));
      }
    } else if (action === "REFUSER") {
      await new RefuserReservation(repo).executer({
        reservationId: params.id,
        transporteurId: utilisateur.id,
      });
      const detail = await repo.trouverDetail(params.id);
      if (detail) {
        notif
          .notifierRefus(
            detail.demande.expediteur.email,
            detail.demande.expediteur.prenom,
            detail.trajet.villeDepart,
            detail.trajet.villeArrivee,
          )
          .catch((e: unknown) => console.error("[Notif refus]", e));
      }
    } else if (action === "LIVRER") {
      // Vérifier que le paiement est effectué avant de confirmer la livraison
      const statutPaiement = await new PaiementRepositoryPrisma().trouverStatutPaiement(params.id);
      if (!statutPaiement || statutPaiement.paiementStatut !== "PAYE") {
        return NextResponse.json(
          { error: "Le paiement doit être effectué avant de confirmer la livraison" },
          { status: 402 },
        );
      }
      await new MarquerLivre(repo).executer({
        reservationId: params.id,
        expediteurId: utilisateur.id,
      });
      const detail = await repo.trouverDetail(params.id);
      if (detail) {
        notif
          .notifierLivraison(
            detail.trajet.transporteur.email,
            detail.trajet.transporteur.prenom,
            detail.trajet.villeDepart,
            detail.trajet.villeArrivee,
          )
          .catch((e: unknown) => console.error("[Notif livraison]", e));
      }
    } else {
      // ANNULER — remboursement automatique si paiement effectué
      const detail = await repo.trouverDetail(params.id);
      await new AnnulerReservation(repo).executer({
        reservationId: params.id,
        expediteurId: utilisateur.id,
      });
      // Remboursement non bloquant : si le paiement était effectué, on rembourse
      new RembourserPaiement(new PaiementRepositoryPrisma())
        .executer({ reservationId: params.id })
        .catch((e: unknown) => console.error("[Remboursement annulation]", e));
      if (detail) {
        notif
          .notifierAnnulation(
            detail.trajet.transporteur.email,
            detail.trajet.transporteur.prenom,
            detail.demande.expediteur.prenom,
            detail.demande.expediteur.nom,
            detail.trajet.villeDepart,
            detail.trajet.villeArrivee,
          )
          .catch((e: unknown) => console.error("[Notif annulation]", e));
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      const mapped = ERREURS[error.message];
      if (mapped) return NextResponse.json({ error: mapped[0] }, { status: mapped[1] });
    }
    console.error("[PATCH /api/reservations/:id]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
