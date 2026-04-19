// app/api/stripe/webhook/route.ts
// POST — endpoint Stripe webhook (corps brut requis pour la vérification de signature)

import { NextResponse } from "next/server";

import { PaiementRepositoryPrisma } from "@/paiements/infrastructure/PaiementRepositoryPrisma";
import { stripe } from "@/paiements/infrastructure/stripe";
import { TraiterPaiementConfirme } from "@/paiements/usecases/TraiterPaiementConfirme";

export const runtime = "nodejs"; // Stripe webhook nécessite le runtime Node, pas Edge

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Signature manquante" }, { status: 400 });
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("STRIPE_WEBHOOK_SECRET manquant");
    return NextResponse.json({ error: "Configuration manquante" }, { status: 500 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[Webhook] Signature invalide :", err);
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const reservationId = session.metadata?.reservationId;
      const paymentIntentId = typeof session.payment_intent === "string"
        ? session.payment_intent
        : null;

      if (reservationId && paymentIntentId) {
        await new TraiterPaiementConfirme(new PaiementRepositoryPrisma()).executer({
          reservationId,
          paymentIntentId,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Webhook] Erreur traitement :", error);
    return NextResponse.json({ error: "Erreur traitement" }, { status: 500 });
  }
}
