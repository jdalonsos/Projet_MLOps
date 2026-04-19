// src/messagerie/domain/MessageRepository.ts
// Interface contrat du repository messagerie — implémentée dans infrastructure/

import type { NouveauMessage, MessageResultat, AccesBooking } from "@/messagerie/domain/Message";

export interface ContexteNotificationMessage {
  destinataireEmail: string;
  destinatairePrenom: string;
  auteurPrenom: string;
  auteurNom: string;
  villeDepart: string;
  villeArrivee: string;
}

export interface MessageRepository {
  verifierAcces(bookingId: string, userId: string): Promise<AccesBooking | null>;
  envoyer(message: NouveauMessage): Promise<string>;
  listerParReservation(bookingId: string): Promise<MessageResultat[]>;
  trouverContexteNotification(
    bookingId: string,
    auteurId: string,
  ): Promise<ContexteNotificationMessage | null>;
}
