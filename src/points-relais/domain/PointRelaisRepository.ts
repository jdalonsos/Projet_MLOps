// src/points-relais/domain/PointRelaisRepository.ts

import type { PointRelaisResume } from "@/points-relais/domain/PointRelais";

export interface RechercherPointsRelaisRequete {
  q: string; // ville ou code postal (min 2 chars)
}

export interface PointRelaisProche extends PointRelaisResume {
  distanceKm: number;
}

export interface PointRelaisRepository {
  rechercherParVilleOuCP(requete: RechercherPointsRelaisRequete): Promise<PointRelaisResume[]>;
  trouverParId(id: string): Promise<PointRelaisResume | null>;
  trouverProches(lat: number, lng: number, limit: number): Promise<PointRelaisProche[]>;
}
