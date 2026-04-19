// src/reservations/usecases/MarquerLivre.ts
// Commande : livraison confirmée → Booking DELIVERED

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export interface MarquerLivreCommande {
  reservationId: string;
  expediteurId: string;
}

export class MarquerLivre {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: MarquerLivreCommande): Promise<void> {
    const reservation = await this.reservationRepository.trouverPourAction(commande.reservationId);
    if (!reservation) throw new Error("RESERVATION_INTROUVABLE");
    if (reservation.expediteurId !== commande.expediteurId) throw new Error("NON_AUTORISE");
    if (reservation.statut !== "ACCEPTED") throw new Error("STATUT_INVALIDE");

    await this.reservationRepository.changerStatut(commande.reservationId, "DELIVERED");
  }
}
