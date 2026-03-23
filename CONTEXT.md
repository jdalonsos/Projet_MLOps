# TRUCKMI — CONTEXT.md
> Dernière mise à jour : 17 mars 2026
> Marketplace de mise en relation expéditeurs / transporteurs — Next.js 14 + Supabase + Prisma — MVP en construction.

---

## 1. État actuel du projet

MVP en cours de construction — phase 1 (base).

<!-- METTRE À JOUR après chaque feature livrée -->
```
[x] Initialisation du projet
[ ] Authentification + rôles (SENDER / CARRIER / BOTH)
[ ] Profil utilisateur
[ ] Publication d'un trajet (Trip)
[ ] Publication d'une demande (ShipmentRequest)
[ ] Recherche par texte ville A → ville B
[ ] Matching par filtres (trajet, date, capacité)
[ ] Réservation + workflow de statuts (PENDING → ACCEPTED → DELIVERED)
[ ] Messagerie par réservation
[ ] Avis après livraison (note 1-5 + commentaire)
[ ] Notifications email (Resend)
```

---

## 2. Fichiers critiques

| Fichier / Dossier | Rôle |
|---|---|
| `prisma/schema.prisma` | **Seule source de vérité BDD** — tout changement structure passe ici |
| `lib/prisma.ts` | Instance Prisma singleton — ne pas modifier |
| `lib/supabase/` | Clients Supabase séparés server / client |
| `app/api/` | Toutes les routes backend |
| `components/ui/` | Composants shadcn/ui — ne pas modifier, copier-coller uniquement |
| `.env.example` | Doit toujours refléter toutes les variables du projet |
| `CHANGELOG.md` | Journal des changements — à mettre à jour à chaque PR |

---

## 3. Modèle de données (7 entités)

```
User ──< Vehicle ──< Trip ──< Booking >── ShipmentRequest
                                │
                         ┌──────┴──────┐
                         │             │
                       Message       Review
```

- `User` — expéditeur, transporteur, ou les deux (role: SENDER | CARRIER | BOTH)
- `Vehicle` — véhicule d'un transporteur (type: CAR | VAN | TRUCK)
- `Trip` — trajet publié par un transporteur (capacité kg/m³, statut: OPEN | FULL | DONE | CANCELLED)
- `ShipmentRequest` — besoin publié par un expéditeur (statut: OPEN | MATCHED | DONE | CANCELLED)
- `Booking` — mise en relation Trip × ShipmentRequest (statut: PENDING | ACCEPTED | REFUSED | CANCELLED | DELIVERED)
- `Message` — messages dans le contexte d'une réservation
- `Review` — avis après livraison (note 1-5 + commentaire)

`Booking` est l'entité centrale — elle relie tout, porte le statut, est parent de Message et Review.

---

## 4. Conventions — instructions pour l'IA

**Commits (Conventional Commits, en français) :**
```
feat(booking): ajouter le statut DELIVERED
fix(auth): corriger la redirection après login
chore(deps): mettre à jour prisma
```

**Branches :**
```
feature/nom-du-ticket
fix/nom-du-bug
refactor/nom-du-sujet
chore/nom-de-la-tache
```

**Règles non négociables :**
- `schema.prisma` est la seule source de vérité — tout changement BDD passe par là, jamais via Supabase Dashboard
- `.env.example` doit être mis à jour immédiatement si une variable est ajoutée
- Zéro `any` TypeScript sans commentaire justificatif sur la ligne
- Tout fichier > 200 lignes doit être découpé — proposer le découpage avant d'écrire
- Aucune librairie installée sans le signaler explicitement

---

## 5. Ce que l'IA NE doit PAS faire

- ❌ Modifier `prisma/schema.prisma` sans signaler explicitement que c'est un changement BDD
- ❌ Installer une librairie sans la nommer et demander confirmation
- ❌ Utiliser `any` TypeScript
- ❌ Créer un fichier > 200 lignes sans proposer un découpage d'abord
- ❌ Toucher à `components/ui/` — shadcn uniquement en copier-coller
- ❌ Modifier `lib/prisma.ts` — singleton stable, ne change pas
- ❌ Proposer des features hors v1 : paiement en ligne, carte/géolocalisation, KYC, app mobile, matching IA, multi-langues, gestion de litiges, GPS temps réel, facturation/TVA

---

## 6. Décisions architecturales actées

- **ADR-0001** : Next.js 14 App Router fullstack — pas de backend séparé, un seul repo, API Routes dans `/app/api/`
- **ADR-0002** : Supabase comme BDD + auth — pas de serveur PostgreSQL custom, auth incluse sans code
- **ADR-0003** : Prisma comme ORM et source de vérité du schéma — migrations versionnées, typage automatique
- **ADR-0004** : Paiement hors v1 — paiement direct entre utilisateurs, Stripe intégré en v2

---

## 7. Ticket en cours de session

<!-- Remplir avant chaque session IA — sans ce contexte, ne pas commencer à générer du code -->

**Ticket :** [NUMÉRO] — [TITRE]

**Objectif de la session :** [UNE PHRASE MAX]

**Fichiers concernés :**
- [ ] [FICHIER_1]
- [ ] [FICHIER_2]

**Contrainte spécifique :** [OPTIONNEL]

---

## 8. Format de réponse attendu

1. **Avant d'écrire du code** — expliquer ce qu'on va faire et pourquoi
2. **Si une décision d'architecture est impliquée** — signaler qu'un ADR est nécessaire avant de continuer
3. **Si un fichier dépasse 200 lignes** — proposer le découpage avant d'écrire la moindre ligne
4. **Si une librairie est nécessaire** — la nommer explicitement, ne pas supposer qu'elle est installée
5. **Après chaque output** — indiquer ce qu'il faut vérifier manuellement
6. **Si quelque chose est ambigu** — poser UNE seule question, pas plusieurs
