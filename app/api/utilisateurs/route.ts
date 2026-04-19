// app/api/utilisateurs/route.ts
// Point d'entrée API — validation Zod + orchestration uniquement, zéro logique métier

import { NextResponse } from "next/server";

import { z } from "zod";

import { SupabaseAuthService } from "@/utilisateurs/infrastructure/SupabaseAuthService";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";
import { InscrireUtilisateur } from "@/utilisateurs/usecases/InscrireUtilisateur";

const schemaInscription = z.object({
  email: z.string().email("Email invalide"),
  motDePasse: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  prenom: z.string().min(1, "Le prénom est requis"),
  nom: z.string().min(1, "Le nom est requis"),
  role: z.enum(["SENDER", "CARRIER", "BOTH"], {
    errorMap: () => ({ message: "Rôle invalide" }),
  }),
  telephone: z.string().optional(),
  codeParrainage: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schemaInscription.safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const useCase = new InscrireUtilisateur(
      new UtilisateurRepositoryPrisma(),
      new SupabaseAuthService(),
    );

    await useCase.executer(body.data);

    return NextResponse.json({ message: "Inscription réussie" }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EMAIL_DEJA_UTILISE") {
        return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 409 });
      }
    }
    console.error("[POST /api/utilisateurs]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
