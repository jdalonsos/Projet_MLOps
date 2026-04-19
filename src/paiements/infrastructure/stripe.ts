// src/paiements/infrastructure/stripe.ts
// Singleton Stripe — côté serveur uniquement, jamais importé dans du code client

import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY manquante — vérifier .env.local");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-03-25.dahlia",
});
