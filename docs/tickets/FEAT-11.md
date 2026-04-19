---

**Version ciblée :** `v2.7.0` (minor) ✅ FERMÉ

**Ticket :** FEAT-11 — Prix indicateur + tarification proportionnelle par réservation

**Objectif de la session :** Afficher un prix indicatif "coffre plein" sur la page d'un trajet, puis calculer et ajuster automatiquement le prix de chaque réservation en proportion du poids et volume réservés par rapport à la capacité totale du trajet.

**Contexte métier concerné :** `trajets` · `reservations`

**Use cases à implémenter :**

- [ ] `CalculerPrixIndicatif` — requête (estimation si 100 % de la capacité est remplie — affiché sur la carte trajet)
- [ ] `CalculerPrixReservation` — requête (prix proportionnel = `prixTrajetTotal × max(poidsKg / capaciteKgTotale, volumeM3 / capaciteM3Totale)`, arrondi à 2 décimales)

**Fichiers concernés :**

- [ ] `src/trajets/domain/PrixCalculateur.ts` — pure functions : `calculerPrixIndicatif(prixEuros)` (retourne `prixEuros` — c'est déjà le prix plein coffre), `calculerPrixReservation(prixEuros, capaciteKgTotale, capaciteM3Totale, poidsKgReserve, volumeM3Reserve)` → retourne le prix proportionnel en €
- [ ] `src/trajets/usecases/CalculerPrixIndicatif.ts` — requête, appelle `PrixCalculateur.calculerPrixIndicatif`
- [ ] `src/reservations/usecases/CalculerPrixReservation.ts` — requête, reçoit les paramètres du trajet + colis, retourne `{ prixEuros: number, baseCalcul: string }` (ex : `"basé sur 60 % du volume"`)
- [ ] `app/api/trajets/[id]/prix-estimation/route.ts` — GET avec query params `?poidsKg=&volumeM3=`, authentifié, retourne `{ prixEuros, baseCalcul }`
- [ ] `app/(dashboard)/reservations/directe/FormulaireReservationDirecte.tsx` — afficher l'estimation de prix en temps réel à mesure que l'utilisateur renseigne poids/volume (appel debounced vers `/api/trajets/[id]/prix-estimation`)
- [ ] `components/trajets/CarteTrajet.tsx` — afficher "Prix estimé : X € (coffre plein)" dans la carte de résultat de recherche
- [ ] `app/(dashboard)/reservations/directe/page.tsx` — passer `capaciteKgTotale` et `capaciteM3Totale` au formulaire (champs existants dans `InfoTrajetPourReservation`)
- [ ] `prisma/schema.prisma` — champ `prixCalculeEuros Float?` sur `Booking` (prix réel appliqué à cette réservation, calculé au moment de la création)
- [ ] `src/reservations/infrastructure/ReservationRepositoryPrisma.ts` — stocker `prixCalculeEuros` lors du `reserverDirectement`

**Contrainte spécifique :**

- La formule retient le **maximum** entre le ratio poids et le ratio volume pour éviter de sous-facturer les colis encombrants mais légers.
- Le calcul se fait toujours côté serveur — la valeur affichée côté client est indicative et peut différer légèrement (arrondis).
- Si `volumeM3` n'est pas renseigné, baser le calcul uniquement sur le poids.
- Le `prixEuros` du trajet représente déjà le prix coffre plein — ne pas introduire un nouveau champ BDD sur `Trip`.
- ⚠️ Changement BDD : ajout de `prixCalculeEuros` sur `Booking` → `npx prisma generate && npx prisma db push` requis.
- Un trajet peut accueillir plusieurs réservations simultanées — la somme des `prixCalculeEuros` peut dépasser `prixEuros` si plusieurs petits colis remplissent le coffre. C'est voulu et acceptable.

---
