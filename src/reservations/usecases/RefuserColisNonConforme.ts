// src/reservations/usecases/RefuserColisNonConforme.ts
// Commande — transporteur signale une non-conformité après acceptation
// Booking ACCEPTED → CANCELLED + restitution capacité + notification expéditeur

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";
import { NotificationReservationService } from "@/reservations/infrastructure/NotificationReservationService";

export interface RefuserColisNonConformeCommande {
  reservationId: string;
  transporteurId: string; // Vérifié côté serveur — seul le transporteur de la réservation peut agir
  motifDetail?: string;
}

export class RefuserColisNonConforme {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: RefuserColisNonConformeCommande): Promise<void> {
    // Charger la réservation pour vérifier l'autorisation et le statut
    const booking = await this.reservationRepository.trouverPourAction(commande.reservationId);

    if (!booking) throw new Error("RESERVATION_INTROUVABLE");
    if (booking.transporteurId !== commande.transporteurId) throw new Error("NON_AUTORISE");
    if (booking.statut !== "ACCEPTED") throw new Error("STATUT_INVALIDE");

    // Transaction atomique : CANCELLED + restitution capacité + ShipmentRequest → OPEN
    const infosNotif = await this.reservationRepository.refuserColisNonConforme(
      commande.reservationId,
      booking.trajetId,
      booking.demandeId,
      booking.poidsKg,
      booking.volumeM3,
      commande.motifDetail,
    );

    // Notification email — hors transaction, échec ignoré pour ne pas bloquer l'action
    await new NotificationReservationService()
      .notifierNonConformite(
        infosNotif.expediteurEmail,
        infosNotif.expediteurPrenom,
        infosNotif.villeDepart,
        infosNotif.villeArrivee,
        commande.motifDetail,
      )
      .catch(() => {});
  }
}
