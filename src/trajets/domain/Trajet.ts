// src/trajets/domain/Trajet.ts
// Entité domaine Trajet — aucune dépendance technique

export type StatutTrajet = "OPEN" | "FULL" | "DONE" | "CANCELLED";

export interface Trajet {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  capaciteKg: number;
  capaciteM3: number;
  prixEuros: number;
  description?: string;
  statut: StatutTrajet;
  transporteurId: string;
  vehiculeId: string;
  createdAt: Date;
}

export interface TransporteurResume {
  prenom: string;
  nom: string;
  noteMoyenne: number | null;
  nombreAvis: number;
}

export interface TrajetResultat {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  adresseDepart?: string;
  adresseArrivee?: string;
  latDepart?: number;
  lngDepart?: number;
  date: Date;
  capaciteKg: number;
  capaciteM3: number;
  prixEuros: number;
  description?: string;
  transporteur: TransporteurResume;
}

export interface TrajetResume {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  capaciteKg: number;
  prixEuros: number;
  statut: StatutTrajet;
}

export interface ReservationSurTrajet {
  id: string;
  statut: string;
  poidsKg: number;
  expediteurPrenom: string;
  expediteurNom: string;
  createdAt: Date;
}

export interface TrajetDetail {
  id: string;
  villeDepart: string;
  villeArrivee: string;
  adresseDepart?: string;
  adresseArrivee?: string;
  date: Date;
  capaciteKg: number;
  capaciteM3: number;
  prixEuros: number;
  description?: string;
  statut: StatutTrajet;
  vehicule: { marque: string; modele: string; type: string };
  reservations: ReservationSurTrajet[];
}

export interface NouveauTrajet {
  villeDepart: string;
  villeArrivee: string;
  adresseDepart?: string;
  adresseArrivee?: string;
  latDepart?: number;
  lngDepart?: number;
  date: Date;
  capaciteKg: number;
  capaciteM3: number;
  prixEuros: number;
  description?: string;
  transporteurId: string;
  vehiculeId: string;
}
