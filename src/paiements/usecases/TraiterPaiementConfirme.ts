// src/paiements/usecases/TraiterPaiementConfirme.ts
// Commande : traite l'événement Stripe checkout.session.completed → marque la réservation comme payée

import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";

export interface TraiterPaiementConfirmeCommande {
  reservationId: string;
  paymentIntentId: string;
}

export class TraiterPaiementConfirme {
  constructor(private readonly paiementRepository: PaiementRepository) {}

  async executer(commande: TraiterPaiementConfirmeCommande): Promise<void> {
    await this.paiementRepository.marquerPaye(commande.reservationId, commande.paymentIntentId);
  }
}
