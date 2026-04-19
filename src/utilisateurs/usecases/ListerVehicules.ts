// src/utilisateurs/usecases/ListerVehicules.ts
// Requête CQS — liste les véhicules d'un transporteur (pour le select PublierTrajet)

import type { Vehicule } from "@/utilisateurs/domain/Vehicule";
import type { VehiculeRepository } from "@/utilisateurs/domain/VehiculeRepository";

export class ListerVehicules {
  constructor(private readonly vehiculeRepository: VehiculeRepository) {}

  async executer(proprietaireId: string): Promise<Vehicule[]> {
    return await this.vehiculeRepository.listerParProprietaire(proprietaireId);
  }
}
