// src/utilisateurs/usecases/ConnecterUtilisateur.ts
// Commande CQS — authentifie l'utilisateur et retourne son rôle pour la redirection
// La session est gérée par Supabase SSR (cookies) — ce use case ne touche pas aux cookies

import type { RoleUtilisateur } from "@/utilisateurs/domain/Utilisateur";
import type { UtilisateurRepository } from "@/utilisateurs/domain/UtilisateurRepository";

export interface ConnecterUtilisateurCommande {
  email: string;
  motDePasse: string;
}

export interface SessionService {
  connecter(email: string, motDePasse: string): Promise<{ id: string; email: string }>;
}

export interface ConnecterUtilisateurResultat {
  role: RoleUtilisateur;
}

export class ConnecterUtilisateur {
  constructor(
    private readonly utilisateurRepository: UtilisateurRepository,
    private readonly sessionService: SessionService,
  ) {}

  async executer(commande: ConnecterUtilisateurCommande): Promise<ConnecterUtilisateurResultat> {
    // 1. Authentifier via Supabase Auth — crée la session (cookies gérés par SSR)
    const session = await this.sessionService.connecter(commande.email, commande.motDePasse);

    // 2. Récupérer le rôle depuis la table User Prisma pour la redirection
    const utilisateur = await this.utilisateurRepository.trouverParId(session.id);

    if (!utilisateur) throw new Error("UTILISATEUR_INTROUVABLE");

    return { role: utilisateur.role };
  }
}
