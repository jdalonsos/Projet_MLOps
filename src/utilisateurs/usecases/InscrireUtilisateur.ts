// src/utilisateurs/usecases/InscrireUtilisateur.ts
// Commande CQS — crée un compte utilisateur (Supabase Auth + User Prisma)
// Aucune dépendance technique : Supabase et Prisma sont injectés via interfaces

import type { RoleUtilisateur } from "@/utilisateurs/domain/Utilisateur";
import type { UtilisateurRepository } from "@/utilisateurs/domain/UtilisateurRepository";

export interface InscrireUtilisateurCommande {
  email: string;
  motDePasse: string;
  prenom: string;
  nom: string;
  role: RoleUtilisateur;
  telephone?: string;
  codeParrainage?: string; // Code du parrain — optionnel, ignoré si invalide
}

export interface AuthService {
  creerCompte(email: string, motDePasse: string): Promise<{ id: string; email: string }>;
}

export class InscrireUtilisateur {
  constructor(
    private readonly utilisateurRepository: UtilisateurRepository,
    private readonly authService: AuthService,
  ) {}

  async executer(commande: InscrireUtilisateurCommande): Promise<void> {
    // 1. Créer le compte Supabase Auth — récupère l'ID généré
    const compte = await this.authService.creerCompte(commande.email, commande.motDePasse);

    // 2. Persister le User en BDD avec le même ID (synchronisation Auth ↔ Prisma)
    await this.utilisateurRepository.sauvegarder({
      id: compte.id,
      email: compte.email,
      role: commande.role,
      prenom: commande.prenom,
      nom: commande.nom,
      telephone: commande.telephone,
      referredBy: commande.codeParrainage,
    });
  }
}
