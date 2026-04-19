// src/expeditions/usecases/ObtenirConditionsExpedition.ts
// Requête pure — retourne la liste des matières interdites au transport

import type { MatièreInterdite } from "@/expeditions/domain/ConditionsExpedition";
import { MATIERES_INTERDITES } from "@/expeditions/domain/ConditionsExpedition";

export class ObtenirConditionsExpedition {
  executer(): readonly MatièreInterdite[] {
    return MATIERES_INTERDITES;
  }
}
