// src/reservations/usecases/RefuserReservation.ts
// Commande : transporteur refuse → Booking REFUSED

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export interface RefuserReservationCommande {
  reservationId: string;
  transporteurId: string;
}

export class RefuserReservation {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: RefuserReservationCommande): Promise<void> {
    const reservation = await this.reservationRepository.trouverPourAction(commande.reservationId);
    if (!reservation) throw new Error("RESERVATION_INTROUVABLE");
    if (reservation.transporteurId !== commande.transporteurId) throw new Error("NON_AUTORISE");
    if (reservation.statut !== "PENDING") throw new Error("STATUT_INVALIDE");

    await this.reservationRepository.refuserEtRestituerCapacite(
      commande.reservationId,
      reservation.trajetId,
      reservation.poidsKg,
      reservation.volumeM3,
    );
  }
}
