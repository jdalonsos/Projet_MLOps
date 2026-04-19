// src/utilisateurs/domain/Vehicule.ts
// Entité domaine Véhicule — aucune dépendance technique

export type TypeVehicule = "CAR" | "VAN" | "TRUCK";

export interface Vehicule {
  id: string;
  type: TypeVehicule;
  marque: string;
  modele: string;
  immatriculation: string;
  poidsMaxKg: number;
  volumeMaxM3: number;
  proprietaireId: string;
  createdAt: Date;
}

export interface NouveauVehicule {
  type: TypeVehicule;
  marque: string;
  modele: string;
  immatriculation: string;
  poidsMaxKg: number;
  volumeMaxM3: number;
  proprietaireId: string;
}
