// src/trajets/usecases/ObtenirDetailTrajet.ts
// Requête : détail d'un trajet avec ses réservations — transporteur uniquement

import type { TrajetDetail } from "@/trajets/domain/Trajet";
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export class ObtenirDetailTrajet {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(id: string, transporteurId: string): Promise<TrajetDetail | null> {
    return this.trajetRepository.trouverDetail(id, transporteurId);
  }
}
