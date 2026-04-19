// src/paiements/infrastructure/PaiementRepositoryPrisma.ts
// Implémentation Prisma de PaiementRepository

import { prisma } from "@/commun/infrastructure/prisma";
import type { InfoPaiementTransporteur, StatutPaiementReservation } from "@/paiements/domain/Paiement";
import type { PaiementRepository } from "@/paiements/domain/PaiementRepository";

export class PaiementRepositoryPrisma implements PaiementRepository {
  async trouverInfoTransporteur(transporteurId: string): Promise<InfoPaiementTransporteur> {
    const user = await prisma.user.findUnique({
      where: { id: transporteurId },
      select: { stripeAccountId: true, stripeOnboarde: true },
    });
    return {
      stripeAccountId: user?.stripeAccountId ?? null,
      stripeOnboarde: user?.stripeOnboarde ?? false,
    };
  }

  async sauvegarderStripeAccount(
    transporteurId: string,
    stripeAccountId: string,
    onboarde: boolean,
  ): Promise<void> {
    await prisma.user.update({
      where: { id: transporteurId },
      data: { stripeAccountId, stripeOnboarde: onboarde },
    });
  }

  async sauvegarderSessionPaiement(
    reservationId: string,
    sessionId: string,
    commissionEuros: number,
    netTransporteurEuros: number,
  ): Promise<void> {
    await prisma.booking.update({
      where: { id: reservationId },
      data: { stripeSessionId: sessionId, commissionEuros, netTransporteurEuros },
    });
  }

  async marquerPaye(reservationId: string, paymentIntentId: string): Promise<void> {
    await prisma.booking.update({
      where: { id: reservationId },
      data: { paiementStatut: "PAYE", stripePaymentIntentId: paymentIntentId },
    });
  }

  async marquerRembourse(reservationId: string): Promise<void> {
    await prisma.booking.update({
      where: { id: reservationId },
      data: { paiementStatut: "REMBOURSE" },
    });
  }

  async trouverStatutPaiement(reservationId: string): Promise<StatutPaiementReservation | null> {
    const booking = await prisma.booking.findUnique({
      where: { id: reservationId },
      select: { paiementStatut: true, stripePaymentIntentId: true },
    });
    if (!booking) return null;
    return {
      paiementStatut: booking.paiementStatut as StatutPaiementReservation["paiementStatut"],
      stripePaymentIntentId: booking.stripePaymentIntentId,
    };
  }
}
