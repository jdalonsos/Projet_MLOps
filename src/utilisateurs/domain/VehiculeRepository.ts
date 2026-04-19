// src/utilisateurs/domain/VehiculeRepository.ts
// Contrat du repository véhicules — défini dans domain/, implémenté dans infrastructure/

import type { NouveauVehicule, Vehicule } from "@/utilisateurs/domain/Vehicule";

export interface CapacitesVehicule {
  capaciteKgMax: number;
  capaciteM3Max: number;
}

export interface VehiculeRepository {
  sauvegarder(vehicule: NouveauVehicule): Promise<string>;
  listerParProprietaire(proprietaireId: string): Promise<Vehicule[]>;
  obtenirCapacites(vehiculeId: string, proprietaireId: string): Promise<CapacitesVehicule | null>;
}
