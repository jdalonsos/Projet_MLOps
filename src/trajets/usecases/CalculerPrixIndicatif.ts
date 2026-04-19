// src/trajets/usecases/CalculerPrixIndicatif.ts
// Requête — prix indicatif "coffre plein" affiché sur la carte trajet
// Le prixEuros du trajet est déjà le prix coffre plein — ce use case sert de point d'entrée CQS

import { calculerPrixIndicatif } from "@/trajets/domain/PrixCalculateur";

export class CalculerPrixIndicatif {
  executer(prixEuros: number): number {
    return calculerPrixIndicatif(prixEuros);
  }
}
