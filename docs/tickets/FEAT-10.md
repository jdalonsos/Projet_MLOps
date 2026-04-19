---

**Version ciblée :** `v2.x.0` (minor)

**Ticket :** FEAT-10 — Préremplissage poids et dimensions lors de la publication d'un trajet

**Objectif de la session :** Lorsqu'un transporteur publie un trajet, préremplir automatiquement les champs capacité (kg et m³) à partir des dimensions du véhicule sélectionné, pour lui éviter de ressaisir des informations déjà connues.

**Contexte métier concerné :** `trajets` · `utilisateurs`

**Use cases à implémenter :**

- [ ] `ObtenirCapacitesVehicule` — requête (retourne `capaciteKgMax` et `capaciteM3Max` d'un véhicule donné, pour préremplissage côté client)

**Fichiers concernés :**

- [ ] `src/utilisateurs/usecases/ObtenirCapacitesVehicule.ts` — requête, reçoit `vehiculeId` + `transporteurId`, retourne `{ capaciteKgMax: number, capaciteM3Max: number }`
- [ ] `src/utilisateurs/domain/UtilisateurRepository.ts` — ajouter `obtenirCapacitesVehicule(vehiculeId: string, transporteurId: string): Promise<{ capaciteKgMax: number, capaciteM3Max: number }>`
- [ ] `src/utilisateurs/infrastructure/UtilisateurRepositoryPrisma.ts` — implémentation via `prisma.vehicle.findFirst({ where: { id, carrierId: transporteurId }, select: { maxWeightKg, maxVolumeM3 } })`
- [ ] `app/api/vehicules/[id]/capacites/route.ts` — GET, authentifié, retourne `{ capaciteKgMax, capaciteM3Max }`
- [ ] `app/(dashboard)/trajets/nouveau/FormulaireNouveauTrajet.tsx` — au changement de `vehiculeId` dans le select, appeler `/api/vehicules/[id]/capacites` et préremplir les inputs `capaciteKg` et `capaciteM3` avec les valeurs max du véhicule (les inputs restent éditables)
- [ ] `app/(dashboard)/trajets/nouveau/page.tsx` — vérifier que les véhicules sont chargés en Server Component et passés comme props au formulaire

**Contrainte spécifique :**

- Le préremplissage est une aide — l'utilisateur peut toujours modifier les valeurs (ne pas bloquer la saisie manuelle).
- L'appel API est déclenché `onChange` sur le select du véhicule — utiliser `useCallback` + `useState` pour éviter les appels en doublon.
- Vérifier côté API que le véhicule appartient bien au transporteur connecté (sécurité IDOR).
- Si le véhicule n'a pas de `maxWeightKg` ou `maxVolumeM3` renseigné, ne pas préremplir (laisser les champs vides).

---
