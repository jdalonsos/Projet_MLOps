// app/api/auth/login/route.ts
// Point d'entrée API — validation Zod + orchestration uniquement, zéro logique métier

import { NextResponse } from "next/server";

import { z } from "zod";

import { verifierLimite } from "@/commun/infrastructure/rateLimit";
import { SupabaseSessionService } from "@/utilisateurs/infrastructure/SupabaseSessionService";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { ConnecterUtilisateur } from "@/utilisateurs/usecases/ConnecterUtilisateur";

const schemaLogin = z.object({
  email: z.string().email("Email invalide"),
  motDePasse: z.string().min(1, "Mot de passe requis"),
});

export async function POST(req: Request) {
  const limite = verifierLimite(req, "login", 5, 60_000);
  if (!limite.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(limite.retryAfter) } },
    );
  }

  try {
    const body = schemaLogin.safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const useCase = new ConnecterUtilisateur(
      new UtilisateurRepositoryPrisma(),
      new SupabaseSessionService(),
    );

    const resultat = await useCase.executer(body.data);

    return NextResponse.json({ role: resultat.role }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "IDENTIFIANTS_INVALIDES") {
        return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 });
      }
      if (error.message === "UTILISATEUR_INTROUVABLE") {
        return NextResponse.json({ error: "Compte introuvable" }, { status: 404 });
      }
    }
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
