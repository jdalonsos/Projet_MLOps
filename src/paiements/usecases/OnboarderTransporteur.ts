// src/paiements/usecases/OnboarderTransporteur.ts
// Commande : crée ou récupère le compte Stripe Connect Express du transporteur
// et retourne l'URL d'onboarding Stripe

import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";
import { stripe } from "@/paiements/infrastructure/stripe";

export interface OnboarderTransporteurCommande {
  transporteurId: string;
  urlRetour: string;       // /profil — si onboarding incomplet
  urlRafraichissement: string; // /api/stripe/connect/onboard — relance le lien
}

export class OnboarderTransporteur {
  constructor(private readonly paiementRepository: PaiementRepository) {}

  async executer(commande: OnboarderTransporteurCommande): Promise<{ url: string }> {
    const info = await this.paiementRepository.trouverInfoTransporteur(commande.transporteurId);

    let stripeAccountId = info.stripeAccountId;

    if (!stripeAccountId) {
      const compte = await stripe.accounts.create({ type: "express", country: "FR" });
      stripeAccountId = compte.id;
      await this.paiementRepository.sauvegarderStripeAccount(
        commande.transporteurId,
        stripeAccountId,
        false,
      );
    }

    const lien = await stripe.accountLinks.create({
      account: stripeAccountId,
      type: "account_onboarding",
      return_url: commande.urlRetour,
      refresh_url: commande.urlRafraichissement,
    });

    return { url: lien.url };
  }
}
