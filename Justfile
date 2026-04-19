# TRUCKMI — Justfile
# Prérequis : installer just → https://github.com/casey/just
# Usage     : just <recette>  |  just --list

# Affiche toutes les recettes disponibles
default:
    @just --list

# ─────────────────────────────────────────
# DÉVELOPPEMENT
# ─────────────────────────────────────────

# Lance le serveur de développement Next.js
dev:
    npm run dev

# Compile l'application pour la production
build:
    npm run build

# Lance l'application compilée en mode production local
preview: build
    npm run start

# ─────────────────────────────────────────
# QUALITÉ DE CODE
# ─────────────────────────────────────────

# Vérifie le linting ESLint
lint:
    npm run lint

# Vérifie les types TypeScript sans compiler
typecheck:
    npm run typecheck

# Formate le code avec Prettier
format:
    npm run format

# Lance lint + typecheck + format en une seule commande
check: lint typecheck format
    @echo "✓ Lint, typecheck et format OK"

# ─────────────────────────────────────────
# PRISMA — BASE DE DONNÉES
# ─────────────────────────────────────────

# Régénère le client Prisma après modification du schéma
db-generate:
    npx prisma generate

# Pousse le schéma vers la base sans créer de migration (dev rapide)
db-push:
    @echo "⚠️  Changement BDD : npx prisma db push va modifier la base Supabase."
    @echo "    Vérifier que schema.prisma est correct avant de continuer."
    npx prisma db push

# Crée et applique une migration versionnée — usage : just db-migrate nom-de-la-migration
db-migrate nom:
    @echo "⚠️  Changement BDD : une migration va être créée et appliquée."
    npx prisma migrate dev --name {{nom}}

# Réinitialise la base de données (supprime toutes les données !)
db-reset:
    @echo "⚠️  ATTENTION : cette commande supprime toutes les données de la base."
    @echo "    Réservée au développement local uniquement. Ctrl+C pour annuler."
    npx prisma migrate reset

# Ouvre Prisma Studio — interface visuelle de la base de données
db-studio:
    npx prisma studio

# Inspecte la base de données et affiche le schéma actuel
db-pull:
    @echo "⚠️  Changement BDD : npx prisma db pull va écraser schema.prisma avec l'état actuel de la base."
    npx prisma db pull

# ─────────────────────────────────────────
# SUPABASE (CLI local)
# ─────────────────────────────────────────

# Démarre Supabase en local (Docker requis)
supa-start:
    npx supabase start

# Arrête Supabase local
supa-stop:
    npx supabase stop

# Affiche le statut et les URLs du projet Supabase local
supa-status:
    npx supabase status

# Génère les types TypeScript depuis le schéma Supabase
supa-types:
    npx supabase gen types typescript --local > src/commun/domain/supabase.types.ts
    @echo "✓ Types générés dans src/commun/domain/supabase.types.ts"

# ─────────────────────────────────────────
# UTILITAIRES
# ─────────────────────────────────────────

# Installe les dépendances npm
install:
    npm install

# Supprime les fichiers générés (.next) pour repartir d'un build propre
clean:
    npx rimraf .next

# Supprime node_modules et réinstalle (résout la plupart des problèmes de dépendances)
reset-deps: clean
    npx rimraf node_modules
    npm install

# Affiche les variables d'environnement chargées depuis .env.local (masque les valeurs sensibles)
env:
    @echo "Variables d'environnement chargées depuis .env.local :"
    @node -e " \
        require('dotenv').config({ path: '.env.local' }); \
        const vars = ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','NEXT_PUBLIC_APP_URL','DATABASE_URL','DIRECT_URL','RESEND_API_KEY']; \
        vars.forEach(k => { \
            const v = process.env[k]; \
            if (v) console.log(k + '=' + v.slice(0,8) + '...'); \
            else console.log(k + '= ⚠️  NON DÉFINIE'); \
        }); \
    "

# Vérifie que toutes les variables d'env obligatoires sont définies
env-check:
    @node -e " \
        require('dotenv').config({ path: '.env.local' }); \
        const required = ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','DATABASE_URL','DIRECT_URL','RESEND_API_KEY','NEXT_PUBLIC_APP_URL']; \
        const missing = required.filter(k => !process.env[k]); \
        if (missing.length) { console.error('❌ Variables manquantes :', missing.join(', ')); process.exit(1); } \
        else console.log('✓ Toutes les variables d\\'environnement sont définies.'); \
    "
