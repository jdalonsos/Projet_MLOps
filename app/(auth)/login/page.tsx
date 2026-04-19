"use client";
// app/(auth)/login/page.tsx — Formulaire de connexion redesigné
import { useState } from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@components/commun/Button";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectApresLogin = searchParams.get("redirect") ?? "/dashboard";

  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email") as string,
          motDePasse: formData.get("motDePasse") as string,
        }),
      });

      const data = (await res.json()) as { role?: string; error?: string };

      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }

      router.push(redirectApresLogin);
      router.refresh();
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Bon retour 👋</h1>
        <p className="mt-1 text-sm text-slate-500">Connectez-vous à votre compte TRUCKMI</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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

        <div>
          <label htmlFor="motDePasse" className="block text-sm font-medium text-slate-700">
            Mot de passe
          </label>
          <input
            id="motDePasse"
            name="motDePasse"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>

        {erreur && <p className="text-sm text-red-600">{erreur}</p>}

        <Button type="submit" isLoading={isLoading} className="w-full">
          Se connecter
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-orange-500 hover:text-orange-600">
          Créer un compte
        </Link>
      </p>
    </>
  );
}
