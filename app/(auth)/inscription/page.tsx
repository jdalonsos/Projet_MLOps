"use client";
// app/(auth)/inscription/page.tsx — Formulaire d'inscription redesigné
import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@components/commun/Button";
import { SelecteurRole } from "@components/commun/SelecteurRole";

type Role = "SENDER" | "CARRIER" | "BOTH";

export default function InscriptionPage() {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    const codeParrainage = (formData.get("codeParrainage") as string) || undefined;
    const payload = {
      email: formData.get("email") as string,
      motDePasse: formData.get("motDePasse") as string,
      prenom: formData.get("prenom") as string,
      nom: formData.get("nom") as string,
      role: formData.get("role") as Role,
      ...(codeParrainage ? { codeParrainage } : {}),
    };

    try {
      const res = await fetch("/api/utilisateurs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }

      router.push("/dashboard");
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Créer un compte</h1>
        <p className="mt-1 text-sm text-slate-500">
          Rejoignez la communauté TRUCKMI en quelques secondes
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Prénom + Nom */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="prenom" className="block text-sm font-medium text-slate-700">
              Prénom
            </label>
            <input
              id="prenom"
              name="prenom"
              type="text"
              required
              autoComplete="given-name"
              placeholder="Marie"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
          <div>
            <label htmlFor="nom" className="block text-sm font-medium text-slate-700">
              Nom
            </label>
            <input
              id="nom"
              name="nom"
              type="text"
              required
              autoComplete="family-name"
              placeholder="Dupont"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            Adresse email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="vous@exemple.fr"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {/* Mot de passe */}
        <div>
          <label htmlFor="motDePasse" className="block text-sm font-medium text-slate-700">
            Mot de passe
          </label>
          <input
            id="motDePasse"
            name="motDePasse"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="••••••••"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
          <p className="mt-1 text-xs text-slate-400">8 caractères minimum</p>
        </div>

        {/* Sélecteur de rôle */}
        <SelecteurRole />

        {/* Code de parrainage — optionnel */}
        <div>
          <label htmlFor="codeParrainage" className="block text-sm font-medium text-slate-700">
            Code de parrainage{" "}
            <span className="font-normal text-slate-400">(optionnel)</span>
          </label>
          <input
            id="codeParrainage"
            name="codeParrainage"
            type="text"
            autoComplete="off"
            placeholder="TM-XXXXXX"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {erreur && <p className="text-sm text-red-600">{erreur}</p>}

        <Button type="submit" isLoading={isLoading} className="w-full">
          Créer mon compte
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Déjà un compte ?{" "}
        <Link href="/login" className="font-medium text-orange-500 hover:text-orange-600">
          Se connecter
        </Link>
      </p>
    </>
  );
}
