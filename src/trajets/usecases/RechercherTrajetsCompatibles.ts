// src/trajets/usecases/RechercherTrajetsCompatibles.ts
// Requête : recherche de trajets OPEN par ville départ / arrivée

import type { TrajetResultat } from "@/trajets/domain/Trajet";
import type { TrajetRepository } from "@/trajets/domain/TrajetRepository";

export interface RechercherTrajetsRequete {
  villeDepart: string;
  villeArrivee: string;
}

export class RechercherTrajetsCompatibles {
  constructor(private readonly trajetRepository: TrajetRepository) {}

  async executer(requete: RechercherTrajetsRequete): Promise<TrajetResultat[]> {
    return this.trajetRepository.rechercherCompatibles({
      villeDepart: requete.villeDepart,
      villeArrivee: requete.villeArrivee,
    });
  }
}
