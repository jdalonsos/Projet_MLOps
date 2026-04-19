// src/expeditions/domain/ExpeditionRepository.ts
// Interface contrat du repository expeditions — implémentée dans infrastructure/

import type {
  NouvelleDemande,
  DemandeResume,
  StatutDemande,
} from "@/expeditions/domain/ShipmentRequest";

export interface DemandeCompatible {
  expediteurEmail: string;
  expediteurPrenom: string;
}

export interface ParamsMatchingTrajet {
  villeDepart: string;  // cityFrom du trajet (ex : "Lyon")
  villeArrivee: string; // cityTo du trajet
  capaciteKg: number;
  capaciteM3: number;
}

export interface ExpeditionRepository {
  sauvegarder(demande: NouvelleDemande): Promise<string>;
  listerParExpediteur(expediteurId: string, statut?: StatutDemande): Promise<DemandeResume[]>;
  trouverDemandesCompatibles(params: ParamsMatchingTrajet): Promise<DemandeCompatible[]>;
}
