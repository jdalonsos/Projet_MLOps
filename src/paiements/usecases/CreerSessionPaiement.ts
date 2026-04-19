// src/paiements/usecases/CreerSessionPaiement.ts
// Commande : crée une Stripe Checkout Session pour payer une réservation
// La commission TRUCKMI (15 %) est prélevée via application_fee_amount

import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";
import { stripe } from "@/paiements/infrastructure/stripe";
import { CalculerCommission } from "@/paiements/usecases/CalculerCommission";

export interface CreerSessionPaiementCommande {
  reservationId: string;
  transporteurId: string;
  prixEuros: number;
  villeDepart: string;
  villeArrivee: string;
  siteUrl: string;
}

export class CreerSessionPaiement {
  constructor(private readonly paiementRepository: PaiementRepository) {}

  async executer(commande: CreerSessionPaiementCommande): Promise<{ url: string }> {
    const info = await this.paiementRepository.trouverInfoTransporteur(commande.transporteurId);

    if (!info.stripeAccountId || !info.stripeOnboarde) {
      throw new Error("TRANSPORTEUR_NON_ONBOARDE");
    }

    const commission = new CalculerCommission().executer({ prixBrutEuros: commande.prixEuros });
    const prixCentimes = Math.round(commande.prixEuros * 100);
    const commissionCentimes = Math.round(commission.commissionEuros * 100);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      currency: "eur",
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: `Transport ${commande.villeDepart} → ${commande.villeArrivee}`,
              description: `Réservation #${commande.reservationId.slice(-6).toUpperCase()}`,
            },
            unit_amount: prixCentimes,
          },
          quantity: 1,
        },
      ],
      payment_intent_data: {
        application_fee_amount: commissionCentimes,
        transfer_data: { destination: info.stripeAccountId },
      },
      metadata: { reservationId: commande.reservationId },
      success_url: `${commande.siteUrl}/reservations/${commande.reservationId}?paiement=succes`,
      cancel_url: `${commande.siteUrl}/reservations/${commande.reservationId}?paiement=annule`,
    });

    if (!session.url) throw new Error("SESSION_STRIPE_INVALIDE");

    await this.paiementRepository.sauvegarderSessionPaiement(
      commande.reservationId,
      session.id,
      commission.commissionEuros,
      commission.netTransporteurEuros,
    );

    return { url: session.url };
  }
}
