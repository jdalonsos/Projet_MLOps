// src/reservations/usecases/AnnulerReservation.ts
// Commande : expéditeur annule une réservation PENDING ou ACCEPTED

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export interface AnnulerReservationCommande {
  reservationId: string;
  expediteurId: string;
}

export class AnnulerReservation {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: AnnulerReservationCommande): Promise<void> {
    const reservation = await this.reservationRepository.trouverPourAction(commande.reservationId);
    if (!reservation) throw new Error("RESERVATION_INTROUVABLE");
    if (reservation.expediteurId !== commande.expediteurId) throw new Error("NON_AUTORISE");
    if (reservation.statut !== "PENDING" && reservation.statut !== "ACCEPTED") {
      throw new Error("STATUT_INVALIDE");
    }

    await this.reservationRepository.annulerReservation(
      commande.reservationId,
      reservation.statut,
      reservation.trajetId,
      reservation.demandeId,
      reservation.poidsKg,
      reservation.volumeM3,
    );
  }
}
