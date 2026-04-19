// src/reservations/usecases/ValiderAcceptationConditions.ts
// Commande — enregistre l'acceptation des conditions d'expédition avec horodatage serveur

import type { ReservationRepository } from "@/reservations/domain/ReservationRepository";

export interface ValiderAcceptationConditionsCommande {
  bookingId: string;
  expediteurId: string;
}

export class ValiderAcceptationConditions {
  constructor(private readonly reservationRepository: ReservationRepository) {}

  async executer(commande: ValiderAcceptationConditionsCommande): Promise<void> {
    // La date est créée côté serveur — ne jamais faire confiance à une date envoyée par le client
    await this.reservationRepository.enregistrerAcceptationConditions(
      commande.bookingId,
      commande.expediteurId,
      new Date(),
    );
  }
}
