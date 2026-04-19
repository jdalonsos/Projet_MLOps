// src/points-relais/usecases/TrouverPointsRelaisProches.ts
// Requête : retourne les N points relais les plus proches d'un point GPS

import type { PointRelaisProche } from "@/points-relais/domain/PointRelaisRepository";
import type { PointRelaisRepository } from "@/points-relais/domain/PointRelaisRepository";

export class TrouverPointsRelaisProches {
  constructor(private readonly repo: PointRelaisRepository) {}

  async executer(lat: number, lng: number, limit = 5): Promise<PointRelaisProche[]> {
    return this.repo.trouverProches(lat, lng, limit);
  }
}
