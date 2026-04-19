---

**Version ciblée :** `v2.x.0` (minor)

**Ticket :** BIZ-02 — Conditions d'expédition (CGU matières interdites) pour l'expéditeur

**Objectif de la session :** Ajouter une étape de validation des conditions d'expédition (matières interdites, marchandises illicites) que l'expéditeur doit obligatoirement cocher avant de soumettre une réservation directe ou une demande de transport.

**Contexte métier concerné :** `expeditions` · `reservations`

**Use cases à implémenter :**

- [ ] `ObtenirConditionsExpedition` — requête (retourne la liste des interdictions à afficher)
- [ ] `ValiderAcceptationConditions` — commande (enregistre que l'expéditeur a accepté les conditions au moment de la réservation, avec horodatage)

**Fichiers concernés :**

- [ ] `src/expeditions/domain/ConditionsExpedition.ts` — liste exhaustive des matières interdites (constante `MATIERES_INTERDITES[]` : explosifs, armes, produits stupéfiants, liquides inflammables, animaux vivants, matières radioactives, déchets dangereux, faux billets, etc.)
- [ ] `src/expeditions/usecases/ObtenirConditionsExpedition.ts` — requête, retourne `MATIERES_INTERDITES`
- [ ] `src/reservations/usecases/ValiderAcceptationConditions.ts` — commande, vérifie que l'expéditeur a coché toutes les cases (règle métier : toutes les cases doivent être `true`)
- [ ] `src/reservations/infrastructure/ReservationRepositoryPrisma.ts` — méthode `enregistrerAcceptationConditions(bookingId, userId, dateAcceptation)`
- [ ] `prisma/schema.prisma` — champ `conditionsAccepteesLe DateTime?` sur `Booking`
- [ ] `app/(dashboard)/reservations/directe/FormulaireReservationDirecte.tsx` — section conditions avec cases à cocher avant le bouton de soumission (bouton désactivé si toutes les cases ne sont pas cochées)
- [ ] `app/(dashboard)/expeditions/nouvelle/page.tsx` — idem pour le formulaire de publication de demande de transport
- [ ] `components/commun/ConditionsExpedition.tsx` — composant réutilisable affichant la liste des interdictions avec cases à cocher

**Contrainte spécifique :**

- Les cases à cocher sont côté client (`"use client"`) — validation côté serveur obligatoire dans la route API (vérifier que `conditionsAcceptees: true` est présent dans le body).
- Le texte des conditions doit mentionner explicitement la responsabilité de l'expéditeur en cas de non-conformité.
- L'acceptation est horodatée côté serveur (`new Date()`) — ne pas faire confiance à une date envoyée par le client.
- ⚠️ Changement BDD : ajout de `conditionsAccepteesLe` sur `Booking` → `npx prisma generate && npx prisma db push` requis.

---
