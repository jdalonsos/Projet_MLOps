// src/trajets/domain/TrajetRepository.ts
// Contrat du repository trajets — défini dans domain/, implémenté dans infrastructure/

import type { NouveauTrajet, TrajetDetail, TrajetResume, TrajetResultat } from "@/trajets/domain/Trajet";

export interface VehiculeTransporteur {
  id: string;
  marque: string;
  modele: string;
  type: string;
}

export interface ParametresRecherche {
  villeDepart: string;
  villeArrivee: string;
  dateMin?: Date;
  poidsMinKg?: number;
  volumeMinM3?: number;
}

export interface TrajetRepository {
  sauvegarder(trajet: NouveauTrajet): Promise<string>;
  vehiculesParTransporteur(transporteurId: string): Promise<VehiculeTransporteur[]>;
  rechercherCompatibles(params: ParametresRecherche): Promise<TrajetResultat[]>;
  listerParTransporteur(transporteurId: string): Promise<TrajetResume[]>;
  trouverDetail(id: string, transporteurId: string): Promise<TrajetDetail | null>;
}
