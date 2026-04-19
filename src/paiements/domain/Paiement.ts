// src/paiements/domain/Paiement.ts
// Types domaine paiement — aucune dépendance Stripe ici

export type PaiementStatut = "EN_ATTENTE" | "PAYE" | "REMBOURSE" | "ECHOUE";

export interface InfoPaiementTransporteur {
  stripeAccountId: string | null;
  stripeOnboarde: boolean;
}

export interface StatutPaiementReservation {
  paiementStatut: PaiementStatut;
  stripePaymentIntentId: string | null;
}
