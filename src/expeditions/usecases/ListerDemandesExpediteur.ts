// src/expeditions/usecases/ListerDemandesExpediteur.ts
// Requête : liste les demandes OPEN d'un expéditeur connecté

import type { ExpeditionRepository } from "@/expeditions/domain/ExpeditionRepository";
import type { DemandeResume } from "@/expeditions/domain/ShipmentRequest";

export class ListerDemandesExpediteur {
  constructor(private readonly expeditionRepository: ExpeditionRepository) {}

  async executer(expediteurId: string): Promise<DemandeResume[]> {
    return this.expeditionRepository.listerParExpediteur(expediteurId, "OPEN");
  }
}
