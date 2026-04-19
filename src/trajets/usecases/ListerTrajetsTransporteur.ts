// src/trajets/usecases/ListerTrajetsTransporteur.ts
// Requête CQS — lit la liste des trajets publiés par un transporteur, ne modifie rien

import type { TrajetResume } from "@/trajets/domain/Trajet";
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export class ListerTrajetsTransporteur {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(transporteurId: string): Promise<TrajetResume[]> {
    return await this.trajetRepository.listerParTransporteur(transporteurId);
  }
}
