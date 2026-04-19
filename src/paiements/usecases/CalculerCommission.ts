// src/paiements/usecases/CalculerCommission.ts
// Requête pure — calcule commission 15 % et net transporteur, sans I/O

import type { CommissionDetails } from "@/paiements/domain/Commission";
import { TAUX_COMMISSION } from "@/paiements/domain/Commission";

export interface CalculerCommissionRequete {
  prixBrutEuros: number;
}

export class CalculerCommission {
  executer({ prixBrutEuros }: CalculerCommissionRequete): CommissionDetails {
    const commissionEuros = Math.round(prixBrutEuros * TAUX_COMMISSION * 100) / 100;
    const netTransporteurEuros = Math.round((prixBrutEuros - commissionEuros) * 100) / 100;
    return { prixBrutEuros, commissionEuros, netTransporteurEuros };
  }
}
