"use client";
// app/(dashboard)/reservations/[id]/BoutonsAction.tsx
// Boutons d'action selon le rôle, le statut et le statut de paiement

import { useState } from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Spinner } from "@components/commun/Spinner";
import { BoutonPayer } from "@components/paiements/BoutonPayer";

type Action = "ACCEPTER" | "REFUSER" | "LIVRER" | "ANNULER";

interface BoutonsActionProps {
  reservationId: string;
  statut: string;
  estTransporteur: boolean;
  estExpediteur: boolean;
  paiementStatut: string;
  prixEuros: number;
  transporteurId: string;
  villeDepart: string;
  villeArrivee: string;
}

export function BoutonsAction({
  reservationId,
  statut,
  estTransporteur,
  estExpediteur,
  paiementStatut,
  prixEuros,
  transporteurId,
  villeDepart,
  villeArrivee,
}: BoutonsActionProps) {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationAnnulation, setConfirmationAnnulation] = useState(false);
  const [dialogNonConformite, setDialogNonConformite] = useState(false);
  const [motifDetail, setMotifDetail] = useState("");

  const MESSAGES: Record<Action, { succes: string; erreur: string }> = {
    ACCEPTER: { succes: "Réservation acceptée ✓", erreur: "Impossible d'accepter" },
    REFUSER:  { succes: "Réservation refusée",    erreur: "Impossible de refuser" },
    LIVRER:   { succes: "Livraison confirmée 🎉", erreur: "Impossible de confirmer" },
    ANNULER:  { succes: "Réservation annulée",    erreur: "Impossible d'annuler" },
  };

  async function signalerNonConformite() {
    setErreur(null);
    setIsLoading(true);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/non-conformite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motifDetail: motifDetail.trim() || undefined }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        const msg = data.error ?? "Impossible de signaler la non-conformité";
        setErreur(msg);
        toast.error(msg);
        return;
      }
      toast.success("Non-conformité signalée — réservation annulée");
      router.refresh();
    } catch {
      toast.error("Impossible de contacter le serveur");
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
      setDialogNonConformite(false);
    }
  }

  async function effectuerAction(action: Action) {
    setErreur(null);
    setIsLoading(true);
    try {
      const res = await fetch(`/api/reservations/${reservationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        const msg = data.error ?? MESSAGES[action].erreur;
        setErreur(msg);
        toast.error(msg);
        return;
      }
      toast.success(MESSAGES[action].succes);
      router.refresh();
    } catch {
      toast.error("Impossible de contacter le serveur");
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  if (statut === "PENDING" && estTransporteur) {
    return (
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => void effectuerAction("ACCEPTER")}
            disabled={isLoading}
            className="flex-1 rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-50"
          >
            {isLoading ? <span className="flex items-center justify-center gap-2"><Spinner />Traitement…</span> : "Accepter la réservation"}
          </button>
          <button
            onClick={() => void effectuerAction("REFUSER")}
            disabled={isLoading}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isLoading ? <span className="flex items-center justify-center gap-2"><Spinner />Traitement…</span> : "Refuser"}
          </button>
        </div>
        {erreur && <p className="text-sm text-red-600">{erreur}</p>}
      </div>
    );
  }

  if (statut === "PENDING" && estExpediteur) {
    return (
      <div className="space-y-3">
        {!confirmationAnnulation ? (
          <button
            type="button"
            onClick={() => setConfirmationAnnulation(true)}
            disabled={isLoading}
            className="w-full rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Annuler ma demande
          </button>
        ) : (
          <div className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              Confirmer l'annulation de cette réservation ?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void effectuerAction("ANNULER")}
                disabled={isLoading}
                className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isLoading ? <span className="flex items-center justify-center gap-2"><Spinner />Annulation…</span> : "Oui, annuler"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmationAnnulation(false)}
                disabled={isLoading}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Non, garder
              </button>
            </div>
          </div>
        )}
        {erreur && <p className="text-sm text-red-600">{erreur}</p>}
      </div>
    );
  }

  if (statut === "ACCEPTED" && estTransporteur) {
    return (
      <div className="space-y-3">
        {!dialogNonConformite ? (
          <button
            type="button"
            onClick={() => setDialogNonConformite(true)}
            disabled={isLoading}
            className="w-full rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Signaler une non-conformité du colis
          </button>
        ) : (
          <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              Refuser le colis pour non-conformité ?
            </p>
            <p className="text-xs text-red-500">
              La réservation sera annulée, la capacité restituée et l&apos;expéditeur notifié.
            </p>
            <textarea
              value={motifDetail}
              onChange={(e) => setMotifDetail(e.target.value)}
              placeholder="Motif facultatif (ex : liquide inflammable détecté, poids réel supérieur…)"
              maxLength={500}
              rows={2}
              className="w-full resize-none rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-red-400 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void signalerNonConformite()}
                disabled={isLoading}
                className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isLoading
                  ? <span className="flex items-center justify-center gap-2"><Spinner />Traitement…</span>
                  : "Confirmer le refus"}
              </button>
              <button
                type="button"
                onClick={() => { setDialogNonConformite(false); setMotifDetail(""); }}
                disabled={isLoading}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Annuler
              </button>
            </div>
          </div>
        )}
        {erreur && <p className="text-sm text-red-600">{erreur}</p>}
      </div>
    );
  }

  if (statut === "ACCEPTED" && estExpediteur) {
    const dejaPaye = paiementStatut === "PAYE";
    return (
      <div className="space-y-3">
        {!dejaPaye ? (
          <BoutonPayer
            reservationId={reservationId}
            transporteurId={transporteurId}
            prixEuros={prixEuros}
            villeDepart={villeDepart}
            villeArrivee={villeArrivee}
          />
        ) : (
          <>
            <div className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 ring-1 ring-green-200">
              ✓ Paiement effectué — {prixEuros.toFixed(2)} €
            </div>
            <button
              onClick={() => void effectuerAction("LIVRER")}
              disabled={isLoading}
              className="w-full rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {isLoading ? <span className="flex items-center justify-center gap-2"><Spinner />Confirmation…</span> : "Confirmer la livraison ✓"}
            </button>
          </>
        )}
        {!confirmationAnnulation ? (
          <button
            type="button"
            onClick={() => setConfirmationAnnulation(true)}
            disabled={isLoading}
            className="w-full rounded-xl border border-red-300 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            Annuler la réservation
          </button>
        ) : (
          <div className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              Annuler cette réservation acceptée ? La capacité sera restituée au transporteur.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void effectuerAction("ANNULER")}
                disabled={isLoading}
                className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isLoading ? <span className="flex items-center justify-center gap-2"><Spinner />Annulation…</span> : "Oui, annuler"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmationAnnulation(false)}
                disabled={isLoading}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Non, garder
              </button>
            </div>
          </div>
        )}
        {erreur && <p className="text-sm text-red-600">{erreur}</p>}
      </div>
    );
  }

  return null;
}
