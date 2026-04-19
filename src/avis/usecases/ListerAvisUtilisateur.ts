// src/avis/usecases/ListerAvisUtilisateur.ts
// Requête : liste les avis reçus par un utilisateur

import type { AvisResultat } from "@/avis/domain/Avis";
import type { AvisRepository } from "@/avis/domain/AvisRepository";

export class ListerAvisUtilisateur {
  constructor(private readonly avisRepository: AvisRepository) {}

  async executer(utilisateurId: string): Promise<AvisResultat[]> {
    return await this.avisRepository.listerParCible(utilisateurId);
  }
}
