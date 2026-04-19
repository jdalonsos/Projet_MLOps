// src/utilisateurs/domain/Utilisateur.ts
// Entité domaine User — aucune dépendance technique (pas de Prisma, pas de Supabase)

export type RoleUtilisateur = "SENDER" | "CARRIER" | "BOTH";

export interface Utilisateur {
  id: string;
  email: string;
  role: RoleUtilisateur;
  prenom: string;
  nom: string;
  telephone?: string;
  reservationRapide: boolean;
  createdAt: Date;
}

export interface NouvelUtilisateur {
  id: string; // ID fourni par Supabase Auth — synchronisé avec User.id Prisma
  email: string;
  role: RoleUtilisateur;
  prenom: string;
  nom: string;
  telephone?: string;
  referredBy?: string; // Code du parrain utilisé à l'inscription
}

export interface StatistiquesParrainage {
  code: string;
  lienParrainage: string;
  nombreFilleuls: number;
}

export interface AvisPublic {
  id: string;
  note: number;
  commentaire: string | null;
  createdAt: Date;
  auteur: { prenom: string; nom: string };
}

export interface ProfilPublicTransporteur {
  id: string;
  prenom: string;
  nom: string;
  createdAt: Date;
  noteMoyenne: number | null;
  nombreAvis: number;
  avis: AvisPublic[];
  trajetsActifsCount: number;
}
