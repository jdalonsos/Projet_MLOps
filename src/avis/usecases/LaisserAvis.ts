// src/avis/usecases/LaisserAvis.ts
// Commande : soumet un avis — uniquement si Booking.status === DELIVERED

import type { AvisRepository } from "@/avis/domain/AvisRepository";

export interface LaisserAvisCommande {
  bookingId: string;
  auteurId: string;
  cibleId: string;
  note: number;
  commentaire?: string;
}

export class LaisserAvis {
  constructor(private readonly avisRepository: AvisRepository) {}

  async executer(commande: LaisserAvisCommande): Promise<string> {
    if (commande.note < 1 || commande.note > 5) throw new Error("NOTE_INVALIDE");

    const conditions = await this.avisRepository.verifierConditions(
      commande.bookingId,
      commande.auteurId,
      commande.cibleId,
    );

    if (!conditions) throw new Error("RESERVATION_INTROUVABLE");
    if (!conditions.estDelivered) throw new Error("LIVRAISON_NON_CONFIRMEE");
    if (!conditions.estParticipant) throw new Error("NON_AUTORISE");
    if (!conditions.cibleValide) throw new Error("CIBLE_INVALIDE");

    return await this.avisRepository.sauvegarder(commande);
  }
}
