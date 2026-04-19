// src/messagerie/usecases/ListerMessages.ts
// Requête : liste les messages d'une réservation (accès réservé aux participants)

import type { MessageResultat } from "@/messagerie/domain/Message";
import type { MessageRepository } from "@/messagerie/domain/MessageRepository";

export interface ListerMessagesRequete {
  bookingId: string;
  userId: string;
}

export class ListerMessages {
  constructor(private readonly messageRepository: MessageRepository) {}

  async executer(requete: ListerMessagesRequete): Promise<MessageResultat[]> {
    const acces = await this.messageRepository.verifierAcces(requete.bookingId, requete.userId);
    if (!acces || !acces.estParticipant) {
      throw new Error("NON_AUTORISE");
    }

    return this.messageRepository.listerParReservation(requete.bookingId);
  }
}
