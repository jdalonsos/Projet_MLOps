"use client";
// components/dashboard/OngletsDashboard.tsx — Onglets Expéditeur / Transporteur (rôle BOTH)

import { useState } from "react";

type OngletId = "expediteur" | "transporteur";

interface OngletsDashboardProps {
  sectionExpediteur: React.ReactNode;
  sectionTransporteur: React.ReactNode;
}

export function OngletsDashboard({ sectionExpediteur, sectionTransporteur }: OngletsDashboardProps) {
  const [ongletActif, setOngletActif] = useState<OngletId>("expediteur");

  return (
    <div className="space-y-6">
      {/* Barre d'onglets */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOngletActif("expediteur")}
          className={[
            "flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors sm:flex-none",
            ongletActif === "expediteur"
              ? "bg-orange-500 text-white"
              : "text-slate-500 hover:bg-slate-100",
          ].join(" ")}
        >
          📦 Expéditeur
        </button>
        <button
          type="button"
          onClick={() => setOngletActif("transporteur")}
          className={[
            "flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors sm:flex-none",
            ongletActif === "transporteur"
              ? "bg-orange-500 text-white"
              : "text-slate-500 hover:bg-slate-100",
          ].join(" ")}
        >
          🚛 Transporteur
        </button>
      </div>

      {/* Contenu de l'onglet actif */}
      {ongletActif === "expediteur" ? sectionExpediteur : sectionTransporteur}
    </div>
  );
}
