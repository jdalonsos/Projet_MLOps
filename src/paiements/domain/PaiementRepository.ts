// src/paiements/domain/PaiementRepository.ts
// Contrat du repository paiements — défini dans domain/, implémenté dans infrastructure/

import type { InfoPaiementTransporteur, StatutPaiementReservation } from "@/paiements/domain/Paiement";

export interface PaiementRepository {
  trouverInfoTransporteur(transporteurId: string): Promise<InfoPaiementTransporteur>;
  sauvegarderStripeAccount(transporteurId: string, stripeAccountId: string, onboarde: boolean): Promise<void>;
  sauvegarderSessionPaiement(
    reservationId: string,
    sessionId: string,
    commissionEuros: number,
    netTransporteurEuros: number,
  ): Promise<void>;
  marquerPaye(reservationId: string, paymentIntentId: string): Promise<void>;
  marquerRembourse(reservationId: string): Promise<void>;
  trouverStatutPaiement(reservationId: string): Promise<StatutPaiementReservation | null>;
}
