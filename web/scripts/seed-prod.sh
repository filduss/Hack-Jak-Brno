#!/usr/bin/env bash
# (Re)seed the production Postgres (Neon) with the synthetic seed data. Run from web/: npm run db:seed:prod
# Pulls the production env from Vercel into a temp dir (deleted afterwards), generates the Postgres
# client, runs prisma/seed.ts, then regenerates the local client from .env (SQLite).
set -euo pipefail
cd "$(dirname "$0")/.."
tmp="$(mktemp -d)"
cleanup() {
  rm -rf "$tmp"
  env -u DATABASE_URL -u DATABASE_URL_UNPOOLED npx prisma generate >/dev/null
}
trap cleanup EXIT

npx --yes vercel@latest env pull "$tmp/prod.env" --environment production --yes
set -a; . "$tmp/prod.env"; set +a
case "${DATABASE_URL:-}" in postgres*) ;; *) echo "seed-prod: no Postgres DATABASE_URL in the Vercel production env" >&2; exit 1 ;; esac
npx prisma generate >/dev/null
npx tsx prisma/seed.ts
