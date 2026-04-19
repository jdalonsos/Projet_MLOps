---

**Version ciblée :** `v2.x.0` (minor)

**Ticket :** BIZ-03 — Refus transporteur pour non-conformité du colis

**Objectif de la session :** Permettre au transporteur de signaler un refus de prise en charge du colis après acceptation, pour cause de non-conformité (matières interdites non déclarées, poids/dimensions réels différents), avec annulation de la réservation et notification à l'expéditeur.

**Contexte métier concerné :** `reservations`

**Use cases à implémenter :**

- [ ] `RefuserColisNonConforme` — commande (passe la `Booking` de `ACCEPTED` → `CANCELLED` avec motif `NON_CONFORMITE`, restitue la capacité au trajet, notifie l'expéditeur)

**Fichiers concernés :**

- [ ] `src/reservations/domain/Reservation.ts` — ajouter le motif d'annulation : type `MotifAnnulation = "ANNULE_EXPEDITEUR" | "ANNULE_TRANSPORTEUR" | "NON_CONFORMITE"`
- [ ] `src/reservations/usecases/RefuserColisNonConforme.ts` — commande, vérifie que l'appelant est bien le transporteur de la réservation, que le statut est `ACCEPTED`, applique la logique de refus
- [ ] `src/reservations/domain/ReservationRepository.ts` — ajouter `refuserColisNonConforme(reservationId: string, transporteurId: string, motifDetail?: string): Promise<void>`
- [ ] `src/reservations/infrastructure/ReservationRepositoryPrisma.ts` — implémentation en transaction atomique : `Booking` → `CANCELLED`, `motifAnnulation: "NON_CONFORMITE"`, restitution `availableKg`/`availableM3`, `ShipmentRequest` → `OPEN`, notification email expéditeur
- [ ] `prisma/schema.prisma` — champ `motifAnnulation String?` et `motifDetail String?` sur `Booking`
- [ ] `app/api/reservations/[id]/non-conformite/route.ts` — POST, transporteur uniquement, body `{ motifDetail?: string }`
- [ ] `app/(dashboard)/reservations/[id]/BoutonsAction.tsx` — ajouter bouton "Signaler non-conformité" visible uniquement pour le transporteur si `statut === "ACCEPTED"`, avec dialog de confirmation et champ motif facultatif
- [ ] `src/commun/infrastructure/NotificationService.ts` (ou `reservations/infrastructure/`) — email expéditeur : "Votre colis a été refusé par le transporteur — motif : [motif]"

**Contrainte spécifique :**

- La restitution de capacité doit se faire dans la même transaction Prisma que le changement de statut — pas de deux appels séparés.
- Le transporteur ne peut signaler une non-conformité que si le statut est `ACCEPTED` — refuser silencieusement sinon (404 ou 409).
- Si un paiement a déjà été effectué (`paiementStatut === "PAYE"`), le ticket ne couvre pas le remboursement (hors périmètre — voir ticket futur `BIZ-04` remboursement Stripe).
- ⚠️ Changement BDD : ajout de `motifAnnulation` et `motifDetail` sur `Booking` → `npx prisma generate && npx prisma db push` requis.

---
