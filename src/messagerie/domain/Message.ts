// src/messagerie/domain/Message.ts
// Entité Message — appartient toujours à une Booking, jamais hors réservation

export interface MessageResultat {
  id: string;
  contenu: string;
  createdAt: Date;
  auteur: { id: string; prenom: string; nom: string };
}

export interface NouveauMessage {
  bookingId: string;
  auteurId: string;
  contenu: string;
}

export interface AccesBooking {
  estParticipant: boolean;
  statut: string;
}
