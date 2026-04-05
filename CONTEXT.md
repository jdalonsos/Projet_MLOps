# TRUCKMI — CONTEXT.md

Dernière mise à jour: 26 mars 2026

## État actuel

Le dépôt contient maintenant un démonstrateur cohérent du produit:

- [x] page d’accueil Next.js
- [x] modèle de données Prisma
- [x] contrats TypeScript partagés
- [x] matching simple de trajets
- [x] réservation métier avec contrôle de capacité
- [x] workflow de statuts `PENDING -> ACCEPTED -> DELIVERED`
- [x] avis après livraison
- [x] tests unitaires des règles principales
- [ ] authentification Supabase
- [ ] persistance base de données réelle
- [ ] API Routes complètes
- [ ] écrans de dashboard connectés

## Fichiers critiques

- `prisma/schema.prisma` : source de vérité du modèle de données
- `lib/demo.ts` : scénario de démonstration utilisé par l’interface
- `src/trajets/usecases/` : recherche et matching
- `src/reservations/usecases/` : réservation et transitions de statut
- `src/avis/usecases/` : publication d’avis
- `types/index.ts` : DTO partagés
- `.env.example` : variables d’environnement attendues

## Règles importantes

- ne pas modifier `components/ui/` sauf nécessité absolue
- ne pas introduire de nouvelle librairie sans le signaler
- ne pas contourner les règles métier dans les pages ou composants
- garder les noms métier en français si cela clarifie l’intention
- rester honnête entre la documentation et l’état réel du code

## But du dépôt

Ce dépôt n’est plus un simple squelette. Il sert maintenant à:

- montrer la proposition de valeur de TRUCKMI
- exposer une logique métier déjà testable
- préparer l’intégration future de Supabase, Prisma runtime et API Routes
