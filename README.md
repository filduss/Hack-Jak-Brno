# Hack-Jak-Brno

Digital Ready: a short digital-skills assessment for FN Brno staff (Hack jak Brno 2026, challenge 02). What we build and why: `docs/challenge.md`.

## Run it

Requires Node.js 20+.

```bash
cd web
npm run setup   # install, migrate SQLite, seed synthetic data
npm run dev     # open http://localhost:3000
```

## Logins

| What | Where | Login |
|---|---|---|
| Employee | http://localhost:3000 | code `DEMO` (the running demo round, the same for everybody) |
| Admin / manager | http://localhost:3000/admin | password `digitalready` (survey rounds, their codes and results) |

The admin password `digitalready` is a fallback for local development only. Set `ADMIN_PASSWORD` in `web/.env` to change it; in production it is required and the fallback is off.

More (DB commands, where things live): `web/README.md`.
