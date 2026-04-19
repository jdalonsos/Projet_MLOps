// src/reservations/domain/Reservation.ts
// Entité Booking — porte le statut, relie Trip et ShipmentRequest
// Statuts : PENDING | ACCEPTED | REFUSED | CANCELLED | DELIVERED

export type StatutReservation = "PENDING" | "ACCEPTED" | "REFUSED" | "CANCELLED" | "DELIVERED";

export type MotifAnnulation = "ANNULE_EXPEDITEUR" | "ANNULE_TRANSPORTEUR" | "NON_CONFORMITE";

export interface Reservation {
  id: string;
  statut: StatutReservation;
  trajetId: string;
  demandeId: string;
  createdAt: Date;
}

export interface NouvelleReservation {
  trajetId: string;
  demandeId: string;
}

export interface ReservationPourAction {
  id: string;
  statut: StatutReservation;
  transporteurId: string;
  expediteurId: string;
  demandeId: string;
  trajetId: string;
  poidsKg: number;
  volumeM3: number | null;
}

export interface ReservationDetail {
  id: string;
  statut: StatutReservation;
  createdAt: Date;
  trajet: {
    id: string;
    villeDepart: string;
    villeArrivee: string;
    date: Date;
    prixEuros: number;
    capaciteKg: number;
    transporteur: { id: string; prenom: string; nom: string; email: string };
  };
  demande: {
    id: string;
    villeDepart: string;
    villeArrivee: string;
    poidsKg: number;
    expediteur: { id: string; prenom: string; nom: string; email: string };
    modeRemise: "MAIN_PROPRE" | "POINT_RELAIS";
    pointRelaisRemise: { nom: string; adresse: string; ville: string; codePostal: string } | null;
    modeLivraison: "MAIN_PROPRE" | "POINT_RELAIS";
    pointRelaisLivraison: { nom: string; adresse: string; ville: string; codePostal: string } | null;
  };
}

export interface ReservationResume {
  id: string;
  statut: StatutReservation;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  prixEuros: number;
  createdAt: Date;
  estTransporteur: boolean;
}

export interface InfoTrajetPourReservation {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  prixEuros: number;
  capaciteKg: number;
  capaciteM3: number;
  statut: string;
  transporteurId: string;
  transporteurEmail: string;
  transporteurPrenom: string;
  transporteurNom: string;
  transporteurReservationRapide: boolean;
  latDepart: number | null;
  lngDepart: number | null;
}

export interface ReservationDirecteCommande {
  trajetId: string;
  expediteurId: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  poidsKg: number;
  volumeM3?: number;
  description?: string;
  modeRemise: "MAIN_PROPRE" | "POINT_RELAIS";
  pointRelaisRemiseId?: string;
  modeLivraison: "MAIN_PROPRE" | "POINT_RELAIS";
  pointRelaisLivraisonId?: string;
  prixCalculeEuros?: number; // Prix proportionnel calculé côté serveur avant création
}

export interface ResultatReservationDirecte {
  reservationId: string;
  autoAccepte: boolean;
}
