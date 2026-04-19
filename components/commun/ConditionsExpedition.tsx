"use client";
// components/commun/ConditionsExpedition.tsx
// Liste des matières interdites + case à cocher — obligatoire avant toute soumission

import { useState } from "react";

import { AlertTriangleIcon } from "lucide-react";

import { MATIERES_INTERDITES } from "@/expeditions/domain/ConditionsExpedition";

interface Props {
  onChange: (accepte: boolean) => void;
}

export function ConditionsExpedition({ onChange }: Props) {
  const [accepte, setAccepte] = useState(false);

  function handleChange(checked: boolean) {
    setAccepte(checked);
    onChange(checked);
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <AlertTriangleIcon className="h-4 w-4 shrink-0 text-amber-600" />
        <p className="text-sm font-semibold text-amber-800">Matières interdites au transport</p>
      </div>

      <ul className="space-y-1">
        {MATIERES_INTERDITES.map((m) => (
          <li key={m.id} className="flex items-start gap-1.5 text-xs text-amber-700">
            <span className="mt-0.5 shrink-0 font-bold text-amber-500">✕</span>
            {m.libelle}
          </li>
        ))}
      </ul>

      <p className="text-xs text-amber-600">
        En cas de non-conformité, le transporteur est en droit de refuser la prise en charge du colis. L&apos;expéditeur est seul responsable de tout dommage, sanction ou litige résultant du non-respect de ces conditions.
      </p>

      <label className="flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={accepte}
          onChange={(e) => handleChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-amber-400 accent-orange-500 focus:ring-orange-400"
        />
        <span className="text-xs font-medium text-amber-800">
          Je confirme que mon envoi ne contient aucune des matières listées ci-dessus et j&apos;accepte d&apos;en assumer l&apos;entière responsabilité.
        </span>
      </label>
    </div>
  );
}
