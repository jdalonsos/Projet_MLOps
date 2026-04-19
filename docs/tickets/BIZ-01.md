---

**Version ciblée :** `v2.x.0` (minor — dans le périmètre Stripe déjà ouvert en v2)

**Ticket :** BIZ-01 — Commission plateforme 15 % sur chaque réservation

**Objectif de la session :** Appliquer automatiquement une commission de 15 % sur le prix de chaque réservation via Stripe Connect, le solde net allant dans le wallet du transporteur.

**Contexte métier concerné :** `paiements` · `reservations`

**Use cases à implémenter :**

- [ ] `CalculerCommission` — requête (calcule montant HT, commission 15 %, net transporteur)
- [ ] `CreerCheckoutSessionAvecCommission` — commande (crée la Stripe Checkout Session en passant `application_fee_amount` vers le compte Connect du transporteur)
- [ ] `ObtenirSoldeTransporteur` — requête (lit le solde disponible sur le compte Stripe Connect du transporteur)

**Fichiers concernés :**

- [ ] `src/paiements/domain/Commission.ts` — type `CommissionDetails { prixBrutEuros, commissionEuros, netTransporteurEuros }`
- [ ] `src/paiements/usecases/CalculerCommission.ts` — règle : `commission = Math.round(prixBrutEuros * 0.15 * 100) / 100`
- [ ] `src/paiements/usecases/CreerCheckoutSessionAvecCommission.ts` — remplace l'actuel `CreerCheckoutSession`, ajoute `application_fee_amount`
- [ ] `src/paiements/infrastructure/StripeRepository.ts` — méthode `creerSessionAvecFee(params)` + `obtenirSolde(stripeAccountId)`
- [ ] `app/api/paiements/checkout/route.ts` — passe désormais la commission au use case
- [ ] `app/(dashboard)/reservations/[id]/BoutonsAction.tsx` — affiche le net transporteur dans `BoutonPayer`
- [ ] `components/paiements/BoutonPayer.tsx` — affiche la ligne "dont 15 % de commission TRUCKMI"
- [ ] `app/(dashboard)/profil/page.tsx` — section solde Stripe si transporteur (wallet)
- [ ] `prisma/schema.prisma` — champ `commissionEuros Float?` + `netTransporteurEuros Float?` sur `Booking`

**Contrainte spécifique :**

- Utiliser `application_fee_amount` (en centimes) dans la Stripe Checkout Session, pas une ligne de facturation séparée.
- Le transporteur doit avoir un compte Stripe Connect actif (`stripeAccountId` non nul) pour que la session soit créée.
- La commission est calculée côté serveur uniquement — jamais côté client.
- ⚠️ Changement BDD : ajout de `commissionEuros` et `netTransporteurEuros` sur `Booking` → `npx prisma generate && npx prisma db push` requis.

---
