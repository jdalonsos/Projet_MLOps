// src/utilisateurs/domain/UtilisateurRepository.ts
// Contrat du repository — défini dans domain/, implémenté dans infrastructure/
// Aucune dépendance technique ici

import type {
  NouvelUtilisateur,
  Utilisateur,
  ProfilPublicTransporteur,
  StatistiquesParrainage,
} from "@/utilisateurs/domain/Utilisateur";

export interface UtilisateurRepository {
  sauvegarder(utilisateur: NouvelUtilisateur): Promise<void>;
  trouverParId(id: string): Promise<Utilisateur | null>;
  trouverParEmail(email: string): Promise<Utilisateur | null>;
  trouverProfilPublic(id: string): Promise<ProfilPublicTransporteur | null>;
  supprimer(id: string): Promise<void>;
  trouverReferralCode(id: string): Promise<string | null>;
  sauvegarderReferralCode(id: string, code: string): Promise<void>;
  compterFilleuls(referralCode: string): Promise<number>;
  activerReservationRapide(id: string, activer: boolean): Promise<void>;
}
