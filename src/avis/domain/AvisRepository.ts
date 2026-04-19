// src/avis/domain/AvisRepository.ts
// Interface contrat du repository avis — implémentée dans infrastructure/

import type { NouvelAvis, AvisResultat, ConditionsAvis } from "@/avis/domain/Avis";

export interface ContexteNotificationAvis {
  cibleEmail: string;
  ciblePrenom: string;
  auteurPrenom: string;
  auteurNom: string;
  villeDepart: string;
  villeArrivee: string;
}

export interface AvisRepository {
  verifierConditions(
    bookingId: string,
    auteurId: string,
    cibleId: string,
  ): Promise<ConditionsAvis | null>;
  sauvegarder(avis: NouvelAvis): Promise<string>;
  listerParCible(cibleId: string): Promise<AvisResultat[]>;
  trouverContexteNotification(
    bookingId: string,
    auteurId: string,
    cibleId: string,
  ): Promise<ContexteNotificationAvis | null>;
}
