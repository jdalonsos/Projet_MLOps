// src/points-relais/usecases/RechercherPointsRelais.ts
// Requête : recherche de points relais La Poste par ville ou code postal

import type { PointRelaisResume } from "@/points-relais/domain/PointRelais";
import type { PointRelaisRepository } from "@/points-relais/domain/PointRelaisRepository";

export interface RechercherPointsRelaisCommande {
  q: string;
}

export class RechercherPointsRelais {
  constructor(private readonly pointRelaisRepository: PointRelaisRepository) {}

  async executer(commande: RechercherPointsRelaisCommande): Promise<PointRelaisResume[]> {
    if (commande.q.trim().length < 2) return [];
    return this.pointRelaisRepository.rechercherParVilleOuCP({ q: commande.q.trim() });
  }
}
