// src/utilisateurs/usecases/ObtenirProfilPublicTransporteur.ts
// Requête : retourne le profil public d'un transporteur (sans connexion requise)

import type { ProfilPublicTransporteur } from "@/utilisateurs/domain/Utilisateur";
import type { UtilisateurRepository } from "@/utilisateurs/domain/UtilisateurRepository";

export class ObtenirProfilPublicTransporteur {
  constructor(private readonly utilisateurRepository: UtilisateurRepository) {}

  async executer(transporteurId: string): Promise<ProfilPublicTransporteur> {
    const profil = await this.utilisateurRepository.trouverProfilPublic(transporteurId);
    if (!profil) throw new Error("TRANSPORTEUR_INTROUVABLE");
    return profil;
  }
}
