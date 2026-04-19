// src/commun/data/catalogueVehicules.ts
// Catalogue statique de véhicules courants en France — aucune API, aucun fetch
// Données estimées : volume de chargement (m³) + charge utile (kg)

import type { TypeVehicule } from "@/utilisateurs/domain/Vehicule";

export interface EntreeVehicule {
  marque: string;
  modele: string;
  type: TypeVehicule;
  volumeM3: number;
  poidsMaxKg: number;
}

export const CATALOGUE_VEHICULES: EntreeVehicule[] = [
  // ── Voitures (CAR) ───────────────────────────────────────────────────────
  { type: "CAR", marque: "Audi",       modele: "A3",              volumeM3: 0.38, poidsMaxKg: 450 },
  { type: "CAR", marque: "Audi",       modele: "A4 Berline",      volumeM3: 0.48, poidsMaxKg: 500 },
  { type: "CAR", marque: "BMW",        modele: "Série 3",         volumeM3: 0.48, poidsMaxKg: 510 },
  { type: "CAR", marque: "BMW",        modele: "Série 5",         volumeM3: 0.53, poidsMaxKg: 530 },
  { type: "CAR", marque: "Citroën",    modele: "C3",              volumeM3: 0.30, poidsMaxKg: 380 },
  { type: "CAR", marque: "Citroën",    modele: "C4",              volumeM3: 0.38, poidsMaxKg: 420 },
  { type: "CAR", marque: "Citroën",    modele: "C5 X",            volumeM3: 0.50, poidsMaxKg: 450 },
  { type: "CAR", marque: "Dacia",      modele: "Logan",           volumeM3: 0.51, poidsMaxKg: 430 },
  { type: "CAR", marque: "Dacia",      modele: "Sandero",         volumeM3: 0.32, poidsMaxKg: 400 },
  { type: "CAR", marque: "Dacia",      modele: "Duster",          volumeM3: 0.45, poidsMaxKg: 450 },
  { type: "CAR", marque: "Ford",       modele: "Fiesta",          volumeM3: 0.29, poidsMaxKg: 380 },
  { type: "CAR", marque: "Ford",       modele: "Focus",           volumeM3: 0.38, poidsMaxKg: 440 },
  { type: "CAR", marque: "Ford",       modele: "Mondeo",          volumeM3: 0.54, poidsMaxKg: 490 },
  { type: "CAR", marque: "Opel",       modele: "Astra",           volumeM3: 0.42, poidsMaxKg: 440 },
  { type: "CAR", marque: "Opel",       modele: "Insignia",        volumeM3: 0.49, poidsMaxKg: 490 },
  { type: "CAR", marque: "Peugeot",    modele: "208",             volumeM3: 0.31, poidsMaxKg: 390 },
  { type: "CAR", marque: "Peugeot",    modele: "308",             volumeM3: 0.41, poidsMaxKg: 440 },
  { type: "CAR", marque: "Peugeot",    modele: "508",             volumeM3: 0.53, poidsMaxKg: 450 },
  { type: "CAR", marque: "Renault",    modele: "Clio",            volumeM3: 0.39, poidsMaxKg: 400 },
  { type: "CAR", marque: "Renault",    modele: "Mégane Berline",  volumeM3: 0.38, poidsMaxKg: 430 },
  { type: "CAR", marque: "Renault",    modele: "Zoé",             volumeM3: 0.34, poidsMaxKg: 390 },
  { type: "CAR", marque: "Seat",       modele: "Leon",            volumeM3: 0.38, poidsMaxKg: 430 },
  { type: "CAR", marque: "Toyota",     modele: "Yaris",           volumeM3: 0.29, poidsMaxKg: 360 },
  { type: "CAR", marque: "Toyota",     modele: "Corolla",         volumeM3: 0.37, poidsMaxKg: 420 },
  { type: "CAR", marque: "Volkswagen", modele: "Polo",            volumeM3: 0.35, poidsMaxKg: 400 },
  { type: "CAR", marque: "Volkswagen", modele: "Golf",            volumeM3: 0.38, poidsMaxKg: 430 },
  { type: "CAR", marque: "Volkswagen", modele: "Passat",          volumeM3: 0.59, poidsMaxKg: 500 },

  // ── Camionnettes (VAN) ───────────────────────────────────────────────────
  { type: "VAN", marque: "Citroën",    modele: "Berlingo",        volumeM3: 3.3,  poidsMaxKg: 800  },
  { type: "VAN", marque: "Citroën",    modele: "Jumpy L1",        volumeM3: 5.1,  poidsMaxKg: 1000 },
  { type: "VAN", marque: "Citroën",    modele: "Jumpy L2",        volumeM3: 6.1,  poidsMaxKg: 1100 },
  { type: "VAN", marque: "Fiat",       modele: "Doblò",           volumeM3: 3.4,  poidsMaxKg: 750  },
  { type: "VAN", marque: "Ford",       modele: "Transit Connect L1", volumeM3: 2.9, poidsMaxKg: 760 },
  { type: "VAN", marque: "Ford",       modele: "Transit Custom L1",  volumeM3: 5.5, poidsMaxKg: 1000 },
  { type: "VAN", marque: "Mercedes",   modele: "Vito L1",         volumeM3: 5.5,  poidsMaxKg: 900  },
  { type: "VAN", marque: "Mercedes",   modele: "Vito L2",         volumeM3: 6.6,  poidsMaxKg: 950  },
  { type: "VAN", marque: "Nissan",     modele: "NV200",           volumeM3: 4.2,  poidsMaxKg: 770  },
  { type: "VAN", marque: "Opel",       modele: "Vivaro L1",       volumeM3: 5.2,  poidsMaxKg: 1000 },
  { type: "VAN", marque: "Peugeot",    modele: "Partner",         volumeM3: 3.3,  poidsMaxKg: 800  },
  { type: "VAN", marque: "Peugeot",    modele: "Expert L1",       volumeM3: 5.1,  poidsMaxKg: 1000 },
  { type: "VAN", marque: "Renault",    modele: "Kangoo",          volumeM3: 3.0,  poidsMaxKg: 640  },
  { type: "VAN", marque: "Renault",    modele: "Trafic L1",       volumeM3: 5.2,  poidsMaxKg: 1000 },
  { type: "VAN", marque: "Renault",    modele: "Trafic L2",       volumeM3: 6.0,  poidsMaxKg: 1100 },
  { type: "VAN", marque: "Toyota",     modele: "Proace City",     volumeM3: 3.3,  poidsMaxKg: 800  },
  { type: "VAN", marque: "Volkswagen", modele: "Caddy",           volumeM3: 3.2,  poidsMaxKg: 700  },
  { type: "VAN", marque: "Volkswagen", modele: "Transporter L1",  volumeM3: 5.8,  poidsMaxKg: 1000 },

  // ── Camions (TRUCK) ──────────────────────────────────────────────────────
  { type: "TRUCK", marque: "Fiat",       modele: "Ducato L3H2",     volumeM3: 13.0, poidsMaxKg: 1300 },
  { type: "TRUCK", marque: "Fiat",       modele: "Ducato L4H3",     volumeM3: 17.0, poidsMaxKg: 1200 },
  { type: "TRUCK", marque: "Ford",       modele: "Transit L3H2",    volumeM3: 11.5, poidsMaxKg: 1300 },
  { type: "TRUCK", marque: "Ford",       modele: "Transit L4H3",    volumeM3: 15.1, poidsMaxKg: 1200 },
  { type: "TRUCK", marque: "Iveco",      modele: "Daily 35S L3H2",  volumeM3: 12.0, poidsMaxKg: 1400 },
  { type: "TRUCK", marque: "Iveco",      modele: "Daily 35S L4H3",  volumeM3: 16.0, poidsMaxKg: 1350 },
  { type: "TRUCK", marque: "Mercedes",   modele: "Sprinter L3H2",   volumeM3: 14.0, poidsMaxKg: 1400 },
  { type: "TRUCK", marque: "Mercedes",   modele: "Sprinter L4H3",   volumeM3: 17.0, poidsMaxKg: 1300 },
  { type: "TRUCK", marque: "Peugeot",    modele: "Boxer L3H2",      volumeM3: 13.0, poidsMaxKg: 1300 },
  { type: "TRUCK", marque: "Peugeot",    modele: "Boxer L4H3",      volumeM3: 17.0, poidsMaxKg: 1200 },
  { type: "TRUCK", marque: "Renault",    modele: "Master L3H2",     volumeM3: 13.0, poidsMaxKg: 1200 },
  { type: "TRUCK", marque: "Renault",    modele: "Master L4H3",     volumeM3: 17.0, poidsMaxKg: 1100 },
  { type: "TRUCK", marque: "Volkswagen", modele: "Crafter L3H2",    volumeM3: 11.3, poidsMaxKg: 1300 },
  { type: "TRUCK", marque: "Volkswagen", modele: "Crafter L4H3",    volumeM3: 17.3, poidsMaxKg: 1300 },
];

/** Marques uniques pour un type donné, triées alphabétiquement */
export function marquesParType(type: TypeVehicule): string[] {
  return [...new Set(CATALOGUE_VEHICULES.filter((v) => v.type === type).map((v) => v.marque))].sort();
}

/** Modèles disponibles pour un type + marque donnés */
export function modelesParMarque(type: TypeVehicule, marque: string): EntreeVehicule[] {
  return CATALOGUE_VEHICULES.filter((v) => v.type === type && v.marque === marque);
}
