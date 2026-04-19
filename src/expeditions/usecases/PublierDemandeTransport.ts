// src/expeditions/usecases/PublierDemandeTransport.ts
// Commande : un expéditeur publie un besoin de transport

import type { ExpeditionRepository } from "@/expeditions/domain/ExpeditionRepository";
import type { ModeRemise } from "@/expeditions/domain/ShipmentRequest";

export interface PublierDemandeTransportCommande {
  villeDepart: string;
  villeArrivee: string;
  date: Date;
  poidsKg: number;
  volumeM3?: number;
  description?: string;
  expediteurId: string;
  modeRemise: ModeRemise;
  pointRelaisRemiseId?: string;
  modeLivraison: ModeRemise;
  pointRelaisLivraisonId?: string;
}

export class PublierDemandeTransport {
  constructor(private readonly expeditionRepository: ExpeditionRepository) {}

  async executer(commande: PublierDemandeTransportCommande): Promise<string> {
    if (commande.poidsKg <= 0) {
      throw new Error("POIDS_INVALIDE");
    }
    if (commande.volumeM3 !== undefined && commande.volumeM3 <= 0) {
      throw new Error("VOLUME_INVALIDE");
    }
    if (commande.date <= new Date()) {
      throw new Error("DATE_INVALIDE");
    }
    if (commande.modeRemise === "POINT_RELAIS" && !commande.pointRelaisRemiseId) {
      throw new Error("POINT_RELAIS_REMISE_MANQUANT");
    }
    if (commande.modeLivraison === "POINT_RELAIS" && !commande.pointRelaisLivraisonId) {
      throw new Error("POINT_RELAIS_LIVRAISON_MANQUANT");
    }

    return await this.expeditionRepository.sauvegarder(commande);
  }
}
