// src/expeditions/domain/ShipmentRequest.ts
// Entité ShipmentRequest — statuts : OPEN | MATCHED | DONE | CANCELLED

export type StatutDemande = "OPEN" | "MATCHED" | "DONE" | "CANCELLED";

export interface DemandeTransport {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  poidsKg: number;
  volumeM3?: number;
  description?: string;
  statut: StatutDemande;
  expediteurId: string;
  createdAt: Date;
}

export interface DemandeResume {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  poidsKg: number;
  volumeM3: number | null;
  statut: StatutDemande;
  date: Date;
}

export type ModeRemise = "MAIN_PROPRE" | "POINT_RELAIS";

export interface NouvelleDemande {
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  poidsKg: number;
  volumeM3?: number;
  description?: string;
  expediteurId: string;
  modeRemise: ModeRemise;
  pointRelaisRemiseId?: string;
  modeLivraison: ModeRemise;
  pointRelaisLivraisonId?: string;
}
