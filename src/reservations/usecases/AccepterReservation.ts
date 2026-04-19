// src/reservations/usecases/AccepterReservation.ts
// Commande : transporteur accepte → Booking ACCEPTED, ShipmentRequest MATCHED

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export interface AccepterReservationCommande {
  reservationId: string;
  transporteurId: string;
}

export class AccepterReservation {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: AccepterReservationCommande): Promise<void> {
    const reservation = await this.reservationRepository.trouverPourAction(commande.reservationId);
    if (!reservation) throw new Error("RESERVATION_INTROUVABLE");
    if (reservation.transporteurId !== commande.transporteurId) throw new Error("NON_AUTORISE");
    if (reservation.statut !== "PENDING") throw new Error("STATUT_INVALIDE");

    await this.reservationRepository.accepterEtMettreAJourCapacite(
      commande.reservationId,
      reservation.demandeId,
      reservation.trajetId,
      reservation.poidsKg,
      reservation.volumeM3,
    );
  }
}
