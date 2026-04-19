// src/paiements/usecases/VerifierOnboardingTransporteur.ts
// Commande : vérifie si l'onboarding Stripe Connect est complet et met à jour le statut

import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";
import { stripe } from "@/paiements/infrastructure/stripe";

export interface VerifierOnboardingCommande {
  transporteurId: string;
}

export class VerifierOnboardingTransporteur {
  constructor(private readonly paiementRepository: PaiementRepository) {}

  async executer(commande: VerifierOnboardingCommande): Promise<{ onboarde: boolean }> {
    const info = await this.paiementRepository.trouverInfoTransporteur(commande.transporteurId);
    if (!info.stripeAccountId) return { onboarde: false };

    const compte = await stripe.accounts.retrieve(info.stripeAccountId);
    const onboarde = compte.charges_enabled && compte.payouts_enabled;

    if (onboarde && !info.stripeOnboarde) {
      await this.paiementRepository.sauvegarderStripeAccount(
        commande.transporteurId,
        info.stripeAccountId,
        true,
      );
    }

    return { onboarde: !!onboarde };
  }
}
