// src/points-relais/domain/PointRelais.ts

export interface PointRelaisResume {
  id: string;
  nom: string;
  type: string;
  adresse: string;
  ville: string;
  codePostal: string;
  lat: number;
  lng: number;
}
