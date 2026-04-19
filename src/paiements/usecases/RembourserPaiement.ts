// src/paiements/usecases/RembourserPaiement.ts
// Commande : rembourse un paiement Stripe et marque la réservation comme remboursée

import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";
import { stripe } from "@/paiements/infrastructure/stripe";

export interface RembourserPaiementCommande {
  reservationId: string;
}

export class RembourserPaiement {
  constructor(private readonly paiementRepository: PaiementRepository) {}

  async executer(commande: RembourserPaiementCommande): Promise<void> {
    const statut = await this.paiementRepository.trouverStatutPaiement(commande.reservationId);

    if (!statut || statut.paiementStatut !== "PAYE" || !statut.stripePaymentIntentId) {
      return; // Rien à rembourser — on laisse passer silencieusement
    }

    await stripe.refunds.create({ payment_intent: statut.stripePaymentIntentId });
    await this.paiementRepository.marquerRembourse(commande.reservationId);
  }
}
