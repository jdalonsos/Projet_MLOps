// src/utilisateurs/usecases/ObtenirCapacitesVehicule.ts
// Requête — retourne la capacité max d'un véhicule pour préremplir le formulaire de trajet
// Vérifie que le véhicule appartient bien au transporteur (sécurité IDOR)

import type { CapacitesVehicule, VehiculeRepository } from "@/utilisateurs/domain/VehiculeRepository";

export interface ObtenirCapacitesVehiculeRequete {
  vehiculeId: string;
  transporteurId: string;
}

export class ObtenirCapacitesVehicule {
  constructor(private readonly vehiculeRepository: VehiculeRepository) {}

  async executer(requete: ObtenirCapacitesVehiculeRequete): Promise<CapacitesVehicule | null> {
    return this.vehiculeRepository.obtenirCapacites(requete.vehiculeId, requete.transporteurId);
  }
}
