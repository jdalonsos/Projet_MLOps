// app/api/messagerie/[reservationId]/route.ts
// GET  — lister les messages d'une réservation
// POST — envoyer un message

import { NextResponse } from "next/server";

import { z } from "zod";

import { verifierLimite } from "@/commun/infrastructure/rateLimit";
import { createClient } from "@/commun/infrastructure/supabase/server";
import { MessageRepositoryPrisma } from "@/messagerie/infrastructure/MessageRepositoryPrisma";
import { NotificationMessagerieService } from "@/messagerie/infrastructure/NotificationMessagerieService";
import { EnvoyerMessage } from "@/messagerie/usecases/EnvoyerMessage";
import { ListerMessages } from "@/messagerie/usecases/ListerMessages";

const schemaMessage = z.object({
  contenu: z.string().min(1, "Le message ne peut pas être vide"),
});

const ERREURS: Record<string, [string, number]> = {
  NON_AUTORISE: ["Accès non autorisé à cette conversation", 403],
  BOOKING_INACTIVE: ["Impossible d'envoyer un message sur une réservation annulée ou refusée", 409],
  CONTENU_VIDE: ["Le message ne peut pas être vide", 400],
};

async function getUserId(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function GET(_req: Request, { params }: { params: { reservationId: string } }) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const useCase = new ListerMessages(new MessageRepositoryPrisma());
    const messages = await useCase.executer({ bookingId: params.reservationId, userId });

    return NextResponse.json({ messages }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      const mapped = ERREURS[error.message];
      if (mapped) return NextResponse.json({ error: mapped[0] }, { status: mapped[1] });
    }
    console.error("[GET /api/messagerie/:id]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { reservationId: string } }) {
  const limite = verifierLimite(req, "messagerie", 30, 60_000);
  if (!limite.ok) {
    return NextResponse.json(
      { error: "Trop de messages envoyés. Réessayez dans quelques secondes." },
      { status: 429, headers: { "Retry-After": String(limite.retryAfter) } },
    );
  }

  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const body = schemaMessage.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.errors[0].message }, { status: 400 });
    }

    const repo = new MessageRepositoryPrisma();
    const useCase = new EnvoyerMessage(repo);
    const messageId = await useCase.executer({
      bookingId: params.reservationId,
      auteurId: userId,
      contenu: body.data.contenu,
    });

    // Notification email non-bloquante — notifie l'autre participant
    repo
      .trouverContexteNotification(params.reservationId, userId)
      .then((ctx) => {
        if (ctx) {
          return new NotificationMessagerieService().notifierNouveauMessage({
            ...ctx,
            apercu: body.data.contenu,
          });
        }
      })
      .catch((e: unknown) => console.error("[Notif message]", e));

    return NextResponse.json({ id: messageId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      const mapped = ERREURS[error.message];
      if (mapped) return NextResponse.json({ error: mapped[0] }, { status: mapped[1] });
    }
    console.error("[POST /api/messagerie/:id]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
