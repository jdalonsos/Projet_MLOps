// src/messagerie/usecases/EnvoyerMessage.ts
// Commande : envoie un message lié à une réservation

import type { MessageRepository } from "@/messagerie/domain/MessageRepository";

export interface EnvoyerMessageCommande {
  bookingId: string;
  auteurId: string;
  contenu: string;
}

export class EnvoyerMessage {
  constructor(private readonly messageRepository: MessageRepository) {}

  async executer(commande: EnvoyerMessageCommande): Promise<string> {
    if (!commande.contenu.trim()) {
      throw new Error("CONTENU_VIDE");
    }

    const acces = await this.messageRepository.verifierAcces(commande.bookingId, commande.auteurId);
    if (!acces || !acces.estParticipant) {
      throw new Error("NON_AUTORISE");
    }
    if (acces.statut === "CANCELLED" || acces.statut === "REFUSED") {
      throw new Error("BOOKING_INACTIVE");
    }

    return this.messageRepository.envoyer({
      bookingId: commande.bookingId,
      auteurId: commande.auteurId,
      contenu: commande.contenu.trim(),
    });
  }
}
