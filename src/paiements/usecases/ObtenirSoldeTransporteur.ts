// src/paiements/usecases/ObtenirSoldeTransporteur.ts
// Requête — lit le solde du compte Stripe Connect du transporteur

import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";
import { stripe } from "@/paiements/infrastructure/stripe";

export interface SoldeTransporteur {
  disponibleEuros: number; // Fonds disponibles (virables)
  enAttenteEuros: number;  // Fonds en cours de traitement
}

export class ObtenirSoldeTransporteur {
  constructor(private readonly paiementRepository: PaiementRepository) {}

  async executer(transporteurId: string): Promise<SoldeTransporteur | null> {
    const info = await this.paiementRepository.trouverInfoTransporteur(transporteurId);
    if (!info.stripeAccountId || !info.stripeOnboarde) return null;

    const balance = await stripe.balance.retrieve(undefined, {
      stripeAccount: info.stripeAccountId,
    });

    const eur = balance.available.find((b) => b.currency === "eur");
    const pending = balance.pending.find((b) => b.currency === "eur");

    return {
      disponibleEuros: (eur?.amount ?? 0) / 100,
      enAttenteEuros: (pending?.amount ?? 0) / 100,
    };
  }
}
