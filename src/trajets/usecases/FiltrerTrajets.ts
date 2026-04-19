// src/trajets/usecases/FiltrerTrajets.ts
// Requête : affine les résultats par date et capacité disponible

import type { TrajetResultat } from "@/trajets/domain/Trajet";
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export interface FiltrerTrajetsRequete {
  villeDepart: string;
  villeArrivee: string;
  dateMin?: Date;
  poidsMinKg?: number;
  volumeMinM3?: number;
}

export class FiltrerTrajets {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(requete: FiltrerTrajetsRequete): Promise<TrajetResultat[]> {
    return this.trajetRepository.rechercherCompatibles(requete);
  }
}
