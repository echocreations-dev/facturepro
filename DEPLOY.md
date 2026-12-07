# Déploiement — Supabase + Vercel

## 1. Supabase (PostgreSQL)

1. Crée un projet sur [supabase.com](https://supabase.com).
2. **SQL Editor → New query** : colle le contenu de [`supabase/schema.sql`](supabase/schema.sql) puis **Run**.
   Cela crée les tables `users` et `proforma_workspace` (une seule ligne `id = 1` contenant tout l'espace de travail en JSON).
3. **Project Settings → Database → Connection string → Connection pooling** (port `6543`).
   Copie la chaîne `postgresql://postgres.<ref>:<mot-de-passe>@aws-0-<region>.pooler.supabase.com:6543/postgres`.

> Utilise la chaîne **Connection pooling** : le code désactive les prepared statements (`prepare: false`) parce que le pooler Supabase (pgbouncer) ne les supporte pas.

## 2. Vercel

1. **Add New → Project → Import** le dépôt `echocreations-dev/facturepro`.
2. Framework preset : **Other** (la configuration est dans `vercel.json`).
3. **Environment Variables** : ajoute `DATABASE_URL` = la chaîne de connexion Supabase (Production + Preview).
4. Deploy.

Vercel exécute `pnpm build:vercel` :

- `vite build` → client statique dans `dist/public`
- `esbuild server/vercel-entry.ts` → fonction serverless `api/index.js` (Express + tRPC)

Le client et l'API sont servis sur le même domaine : les appels `/api/trpc` et `/api/platform/config.js` fonctionnent sans CORS.

## 3. Vérification

- `https://<ton-projet>.vercel.app/api/health` → `{"status":"ok"}`
- Ouvre l'application : la sauvegarde doit fonctionner (elle écrit dans `proforma_workspace`).

## 4. Développement local

```bash
cp .env.example .env      # puis mets ta chaîne Supabase
pnpm install
pnpm dev                  # http://localhost:3000
```
