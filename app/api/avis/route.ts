// app/api/avis/route.ts
// GET  — lister les avis reçus par un utilisateur (?utilisateurId=...)
// POST — laisser un avis

import { NextResponse } from "next/server";

import { Prisma } from "@prisma/client";
import { z } from "zod";

import { AvisRepositoryPrisma } from "@/avis/infrastructure/AvisRepositoryPrisma";
import { NotificationAvisService } from "@/avis/infrastructure/NotificationAvisService";
import { verifierLimite } from "@/commun/infrastructure/rateLimit";
import { LaisserAvis } from "@/avis/usecases/LaisserAvis";
import { ListerAvisUtilisateur } from "@/avis/usecases/ListerAvisUtilisateur";
import { createClient } from "@/commun/infrastructure/supabase/server";

const schemaPost = z.object({
  bookingId: z.string().uuid(),
  cibleId: z.string().uuid(),
  note: z.number().int().min(1).max(5),
  commentaire: z.string().max(500).optional(),
});

const schemaGet = z.object({
  utilisateurId: z.string().uuid(),
});

const ERREURS: Record<string, [string, number]> = {
  RESERVATION_INTROUVABLE: ["Réservation introuvable", 404],
  LIVRAISON_NON_CONFIRMEE: [
    "Impossible de laisser un avis avant la confirmation de livraison",
    409,
  ],
  NON_AUTORISE: ["Accès non autorisé", 403],
  CIBLE_INVALIDE: ["La cible de l'avis est invalide", 400],
  NOTE_INVALIDE: ["La note doit être entre 1 et 5", 400],
};

async function getUserId(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = schemaGet.safeParse({ utilisateurId: searchParams.get("utilisateurId") });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Paramètre utilisateurId manquant ou invalide" },
        { status: 400 },
      );
    }

    const avis = await new ListerAvisUtilisateur(new AvisRepositoryPrisma()).executer(
      parsed.data.utilisateurId,
    );
    return NextResponse.json({ avis }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/avis]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const limite = verifierLimite(req, "avis", 5, 60_000);
  if (!limite.ok) {
    return NextResponse.json(
      { error: "Trop de requêtes. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(limite.retryAfter) } },
    );
  }

  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const body = schemaPost.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const repo = new AvisRepositoryPrisma();
    const useCase = new LaisserAvis(repo);
    const avisId = await useCase.executer({ ...body.data, auteurId: userId });

    // Notification email non-bloquante — notifie la cible de l'avis
    repo
      .trouverContexteNotification(body.data.bookingId, userId, body.data.cibleId)
      .then((ctx) => {
        if (ctx) {
          return new NotificationAvisService().notifierNouvelAvis({ ...ctx, note: body.data.note });
        }
      })
      .catch((e: unknown) => console.error("[Notif avis]", e));

    return NextResponse.json({ id: avisId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      const mapped = ERREURS[error.message];
      if (mapped) return NextResponse.json({ error: mapped[0] }, { status: mapped[1] });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Vous avez déjà laissé un avis pour cette réservation" },
        { status: 409 },
      );
    }
    console.error("[POST /api/avis]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
