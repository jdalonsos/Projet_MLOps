"use client";
// app/(dashboard)/reservations/[id]/FormulaireAvis.tsx
// Formulaire pour laisser un avis après livraison — client component

import { useState } from "react";

import { CheckCircleIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@components/commun/Button";

interface FormulaireAvisProps {
  bookingId: string;
  cibleId: string;
  cibleNom: string;
}

const ETOILES = [1, 2, 3, 4, 5];

export function FormulaireAvis({ bookingId, cibleId, cibleNom }: FormulaireAvisProps) {
  const [note, setNote] = useState(0);
  const [survol, setSurvol] = useState(0);
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (note === 0) {
      setErreur("Veuillez sélectionner une note.");
      return;
    }
    setErreur(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/avis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          cibleId,
          note,
          commentaire: commentaire.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }
      toast.success("Avis publié — merci !");
      setSucces(true);
    } catch {
      toast.error("Impossible de contacter le serveur");
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  if (succes) {
    return (
      <section className="flex flex-col items-center rounded-2xl bg-green-50 py-8 text-center ring-1 ring-green-100">
        <CheckCircleIcon className="mb-3 h-10 w-10 text-green-500" />
        <p className="font-semibold text-green-800">Merci pour votre avis !</p>
        <p className="mt-1 text-sm text-green-600">Il a bien été enregistré.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Laisser un avis pour {cibleNom}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Sélecteur d'étoiles */}
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Note *</p>
          <div className="flex gap-1">
            {ETOILES.map((etoile) => (
              <button
                key={etoile}
                type="button"
                onClick={() => setNote(etoile)}
                onMouseEnter={() => setSurvol(etoile)}
                onMouseLeave={() => setSurvol(0)}
                className="text-3xl transition-colors focus:outline-none"
                aria-label={`${etoile} étoile${etoile > 1 ? "s" : ""}`}
              >
                <span className={(survol || note) >= etoile ? "text-orange-400" : "text-slate-200"}>
                  ★
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Commentaire optionnel */}
        <div>
          <label htmlFor="commentaire" className="mb-1.5 block text-sm font-medium text-slate-700">
            Commentaire <span className="font-normal text-slate-400">— optionnel</span>
          </label>
          <textarea
            id="commentaire"
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Décrivez votre expérience..."
            className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {erreur && <p className="text-sm text-red-600">{erreur}</p>}

        <Button type="submit" isLoading={isLoading} disabled={note === 0} className="w-full">
          Soumettre l&apos;avis
        </Button>
      </form>
    </section>
  );
}
