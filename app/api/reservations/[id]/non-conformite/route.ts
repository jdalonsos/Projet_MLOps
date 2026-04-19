// app/api/reservations/[id]/non-conformite/route.ts
// POST — transporteur signale une non-conformité sur une réservation ACCEPTED

import { NextResponse } from "next/server";

import { z } from "zod";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { RefuserColisNonConforme } from "@/reservations/usecases/RefuserColisNonConforme";

const schema = z.object({
  motifDetail: z.string().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

    const body = schema.safeParse(await req.json());
    if (!body.success) return NextResponse.json({ error: body.error.flatten() }, { status: 400 });

    await new RefuserColisNonConforme(new ReservationRepositoryPrisma()).executer({
      reservationId: params.id,
      transporteurId: user.id,
      motifDetail: body.data.motifDetail,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "NON_AUTORISE") {
        return NextResponse.json({ error: "Accès interdit" }, { status: 403 });
      }
      if (error.message === "STATUT_INVALIDE") {
        return NextResponse.json(
          { error: "Cette action n'est possible que sur une réservation acceptée." },
          { status: 409 },
        );
      }
      if (error.message === "RESERVATION_INTROUVABLE") {
        return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });
      }
    }
    console.error("[POST /api/reservations/[id]/non-conformite]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
