// src/paiements/domain/Commission.ts
// Règles métier de la commission TRUCKMI — aucune dépendance technique

export const TAUX_COMMISSION = 0.15; // 15 % prélevés par TRUCKMI sur chaque réservation

export interface CommissionDetails {
  prixBrutEuros: number;
  commissionEuros: number;      // 15 % du prix brut
  netTransporteurEuros: number; // Prix brut − commission
}
