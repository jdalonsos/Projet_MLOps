# TRUCKMI

TRUCKMI est un demonstrateur de marketplace logistique en francais. L'application permet de comparer plusieurs offres de transport pour un meme trajet, avec une logique orientee colis, poids, volume, services et visualisation cartographique.

## Ce que contient ce depot

- une interface Next.js 14 en francais
- une carte interactive embarquee avec trace des trajets
- une structure metier claire avec domaines, use cases et repository
- une base fictive pour la demonstration produit
- des tests unitaires Vitest sur la logique metier principale

## Stack technique

- Next.js 14 App Router
- TypeScript strict
- Tailwind CSS
- shadcn/ui
- Leaflet + React Leaflet
- Vitest
- Prisma et Supabase prevus pour la suite

## Structure du projet

```txt
.
├── app/
├── components/
├── docs/
├── lib/
├── prisma/
├── src/
│   ├── avis/
│   ├── commun/
│   ├── logistique/
│   ├── reservations/
│   └── trajets/
├── types/
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Prerequis

- Node.js 20 ou plus recent
- npm
- Docker Desktop si vous souhaitez lancer le projet en conteneur

## Lancement manuel en developpement

1. Installer les dependances:

```bash
npm install
```

2. Lancer l'application en mode developpement:

```bash
npm run dev
```

3. Ouvrir l'application dans le navigateur:

- [http://localhost:3000](http://localhost:3000)

## Lancement manuel en mode production

1. Installer les dependances:

```bash
npm install
```

2. Construire l'application:

```bash
npm run build
```

3. Demarrer le serveur de production:

```bash
npm run start
```

4. Ouvrir l'application:

- [http://localhost:3000](http://localhost:3000)

## Lancement avec Docker

### Construire l'image

```bash
docker build -t truckmi .
```

### Lancer le conteneur

```bash
docker run --rm -p 3000:3000 --name truckmi-app truckmi
```

Application accessible sur:

- [http://localhost:3000](http://localhost:3000)

### Arreter le conteneur

Dans le terminal du conteneur, utiliser `Ctrl + C`.

Si le conteneur tourne en arriere-plan:

```bash
docker stop truckmi-app
```

## Lancement avec Docker Compose

### Demarrer

```bash
docker compose up --build
```

### Demarrer en arriere-plan

```bash
docker compose up --build -d
```

### Arreter

```bash
docker compose down
```

## Verification utile avant partage

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

## Variables d'environnement

Pour la demo actuelle, aucune variable d'environnement n'est obligatoire pour afficher l'interface principale.

Si vous voulez ensuite brancher Supabase, Prisma ou les emails, copiez `.env.example` vers `.env.local` puis completez les valeurs.

## Notes pour votre groupe

- le mode le plus simple pour une demo rapide est `docker compose up --build`
- le mode le plus pratique pour developper est `npm run dev`
- la carte et les offres affichent des donnees fictives metier, prêtes a etre remplacees par une vraie API plus tard
## Documentation complementaire

- methode de travail IA / MLOps: [docs/vibe-coding-mlops.md](docs/vibe-coding-mlops.md)