// src/utilisateurs/usecases/AjouterVehicule.ts
// Commande CQS — un transporteur ajoute un véhicule à son profil

import type { TypeVehicule } from "@/utilisateurs/domain/Vehicule";
import type { VehiculeRepository } from "@/utilisateurs/domain/VehiculeRepository";

export interface AjouterVehiculeCommande {
  type: TypeVehicule;
  marque: string;
  modele: string;
  immatriculation: string;
  poidsMaxKg: number;
  volumeMaxM3: number;
  proprietaireId: string;
}

export class AjouterVehicule {
  constructor(private readonly vehiculeRepository: VehiculeRepository) {}

  async executer(commande: AjouterVehiculeCommande): Promise<string> {
    if (commande.poidsMaxKg <= 0 || commande.volumeMaxM3 <= 0) {
      throw new Error("CAPACITE_INVALIDE");
    }

    return await this.vehiculeRepository.sauvegarder({
      type: commande.type,
      marque: commande.marque,
      modele: commande.modele,
      immatriculation: commande.immatriculation,
      poidsMaxKg: commande.poidsMaxKg,
      volumeMaxM3: commande.volumeMaxM3,
      proprietaireId: commande.proprietaireId,
    });
  }
}
