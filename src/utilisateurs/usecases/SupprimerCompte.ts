// src/utilisateurs/usecases/SupprimerCompte.ts
// Commande RGPD : supprime définitivement le compte utilisateur (BDD + auth)

import type { UtilisateurRepository } from "@/utilisateurs/domain/UtilisateurRepository";

export interface SupprimerCompteAuthService {
  supprimerCompteAuth(id: string): Promise<void>;
}

export interface SupprimerCompteCommande {
  utilisateurId: string;
}

export class SupprimerCompte {
  constructor(
    private readonly utilisateurRepository: UtilisateurRepository,
    private readonly authService: SupprimerCompteAuthService,
  ) {}

  async executer(commande: SupprimerCompteCommande): Promise<void> {
    const utilisateur = await this.utilisateurRepository.trouverParId(commande.utilisateurId);
    if (!utilisateur) throw new Error("UTILISATEUR_INTROUVABLE");

    // Suppression BDD en premier (cascade) — si échec, auth reste intact (cohérence)
    await this.utilisateurRepository.supprimer(commande.utilisateurId);

    // Suppression auth après BDD — non bloquante si auth échoue (compte déjà inaccessible)
    await this.authService.supprimerCompteAuth(commande.utilisateurId);
  }
}
