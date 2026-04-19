// src/avis/domain/Avis.ts
// Entités et types du domaine avis

export interface NouvelAvis {
  bookingId: string;
  auteurId: string;
  cibleId: string;
  note: number; // 1 à 5
  commentaire?: string;
}

export interface AvisResultat {
  id: string;
  note: number;
  commentaire: string | null;
  createdAt: Date;
  auteur: { id: string; prenom: string; nom: string };
}

export interface ConditionsAvis {
  estDelivered: boolean;
  estParticipant: boolean;
  cibleValide: boolean;
}
