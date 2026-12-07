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
3. **Environment Variables** : ajoute `DATABASE_URL` = la chaîne de connexion Supabase (Production + Preview),
   et `WORKSPACE_SAVE_KEY` = une clé longue et aléatoire (Production + Preview).
4. Deploy.

Vercel exécute `pnpm build:vercel` :

- `vite build` → client statique dans `dist/public`
- `api/index.js` (commité) → fonction serverless (Express + tRPC), générée depuis
  `server/vercel-entry.ts` par `pnpm build:api`.

> Vercel ne transforme en fonction que les fichiers **déjà présents dans `api/`** avant le build :
> un fichier `api/index.js` créé pendant le build n'est jamais déployé, et un `api/index.ts`
> isolé est transpilé sans ses imports (`ERR_MODULE_NOT_FOUND`). Le bundle `api/index.js` est donc
> versionné : après toute modification du serveur, lance `pnpm build:api` et commite le fichier.

Le client et l'API sont servis sur le même domaine : les appels `/api/trpc` et `/api/platform/config.js` fonctionnent sans CORS.

## 3. Vérification

- `https://<ton-projet>.vercel.app/api/health` → `{"status":"ok"}`
- Ouvre l'application : la sauvegarde doit fonctionner (elle écrit dans `proforma_workspace`).

## Écriture protégée

La lecture est publique, mais `workspace.save` exige la clé `WORKSPACE_SAVE_KEY` :

- Première tentative d'enregistrement → une fenêtre demande la clé. Elle est mémorisée dans le navigateur (`localStorage`).
- Si la variable est absente du serveur, l'enregistrement est refusé (fail closed) avec un message explicite.
- Pour changer la clé : modifier la variable sur Vercel, redéployer, puis vider `proforma.saveKey` du navigateur (ou saisir la nouvelle clé quand elle est demandée).

## 4. Si « No Production Deployment » s'affiche

Cet écran veut dire qu'aucun déploiement de production n'a encore réussi (pas qu'il a échoué) :

1. **Deployments** (menu de gauche) : regarde s'il existe un déploiement en `Error` et ouvre ses **Build Logs**.
2. **Bannière « Confirm your identity »** en haut : le compte doit être vérifié avant de déployer. Termine la vérification, puis relance.
3. **Settings → Git** : la production branch doit être `main`, et l'app GitHub de Vercel doit avoir accès au dépôt `echocreations-dev/facturepro`.
4. **Settings → Build & Development Settings** : Root Directory = `.`, Build Command = `pnpm build:vercel`, Output Directory = `dist/public` (ou laisse `vercel.json` faire foi).
5. **Settings → Environment Variables** : `DATABASE_URL` doit exister pour **Production** (pas seulement Preview).
6. Puis **Deployments → ⋯ → Redeploy** en décochant le cache.

Erreurs fréquentes :

| Message | Cause | Correctif |
| --- | --- | --- |
| `ERR_PNPM_OUTDATED_LOCKFILE` | `package.json` et `pnpm-lock.yaml` désynchronisés | `pnpm install --lockfile-only` puis commit du lock |
| `No Output Directory named "dist/public"` | le build a échoué avant | lire les logs du build |
| `FUNCTION_INVOCATION_FAILED` sur `/api/*` | `DATABASE_URL` absent ou mauvais | ajouter/corriger la variable puis redéployer |

## 5. Développement local

```bash
cp .env.example .env      # puis mets ta chaîne Supabase et WORKSPACE_SAVE_KEY
pnpm install
pnpm dev                  # http://localhost:3000
```
