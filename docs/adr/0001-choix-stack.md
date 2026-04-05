# ADR-0001 — Choix de la stack technique

| | |
|---|---|
| **Date** | 26 mars 2026 |
| **Statut** | Accepté |
| **Décideurs** | Équipe TRUCKMI |
| **Ticket associé** | Initialisation de la base projet |

## 1. Problème

TRUCKMI doit démontrer rapidement un produit de mise en relation expéditeur / transporteur avec une base technique crédible, simple à reprendre et peu coûteuse.

## 2. Décision

La stack retenue est la suivante:

- Next.js 14 App Router
- TypeScript strict
- Prisma
- Supabase
- Tailwind CSS
- shadcn/ui
- Resend
- Vercel

## 3. Raisons principales

- un seul dépôt pour l’interface et la logique de composition
- un modèle relationnel clair grâce à Prisma
- une cible naturelle pour la base et l’auth avec Supabase
- une productivité élevée pour une petite équipe
- une stack bien couverte par les outils d’assistance au code

## 4. Conséquences

### Positives
- cohérence globale du projet
- démarrage rapide
- coûts faibles au stade MVP
- structure simple à documenter et à reprendre

### Négatives
- dépendance forte à l’écosystème Vercel / Supabase
- besoin futur de compléter l’API, l’auth et la persistance réelle
- nécessité d’ajouter des workers externes si le produit gagne en complexité
