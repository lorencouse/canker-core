# Deployment

Canker Core runs on the **Oracle server `firstmate-1` (public `161.153.65.18`,
Tailscale `100.124.64.106`)**, a second server in the Coolify instance on the
Hetzner VPS (`46.224.227.119`). The app is served behind Coolify's bundled
Traefik proxy on the Oracle server, which issues TLS via Let's Encrypt. Coolify
itself (dashboard and API) still runs on the Hetzner VPS.

The difference from maleq is the database. maleq talks to a separate
WordPress/MySQL host; Canker Core owns its data, so it gets a **Coolify-managed
Postgres service on the same server**. No extra machine, no managed-database bill.

---

## Architecture

```
                    ┌──────────────────────────────────────────┐
  Internet ──443──► │ Traefik (Coolify)     TLS termination     │
                    └───────────────┬──────────────────────────┘
                                    │ :3000
                    ┌───────────────▼──────────────────────────┐
                    │ canker-core (Next.js standalone, Docker) │
                    │   Better Auth runs in-process            │
                    └───────────────┬──────────────────────────┘
                                    │ :5432 (internal network)
                    ┌───────────────▼──────────────────────────┐
                    │ Postgres 16 (Coolify managed service)    │
                    └──────────────────────────────────────────┘
```

Auth is a library inside the app process, not a service — there is nothing extra
to run, monitor, or pay for.

---

## Deployed resources

Running on the Oracle server (`161.153.65.18`), project **Canker Core**:

| Resource | UUID / value |
|---|---|
| Project | `0y1yh6n2gespythamcoewcod` |
| Environment | `production` |
| Postgres 16 | `pm3dc7rqkojfdozptjx0vb41` (internal host, port 5432, db/user `canker`) |
| Application | `o1h0i2psbar7l5y4as4ra9di` |
| Image | `localhost:5000/canker-core:<git-sha>` |
| Staging URL | `https://canker.46.224.227.119.sslip.io` |

`sslip.io` resolves any `<anything>.<ip>.sslip.io` to that IP, so Traefik issues a
real certificate without touching DNS. Handy for verifying before cutover.

---

## Building and shipping an image

The VPS runs at its CPU limit (load ~4 on 4 vCPUs, with kouzr's containers
already saturating it), so **images are built locally and shipped**, never built
on the server. This mirrors how kouzr deploys — its images come from the same
`kouzr-registry` container.

> **`NEXT_PUBLIC_SITE_URL` must be the real domain at build time.** The
> marketing pages, `robots.txt`, `sitemap.xml` and the Open Graph card are
> statically prerendered, and each one bakes in an absolute URL built from
> this value. Leave it empty and the image ships a `sitemap.xml` full of
> `http://localhost:3000` links and canonicals pointing at localhost — which
> is worse than having none, because it tells Google the real pages are
> duplicates of something it cannot fetch. The runtime `SITE_URL` cannot
> rescue this: those files are written during the build.

```bash
SHA=$(git rev-parse --short HEAD)
# Version v1.N in the footer: N is main's commit count at HEAD. Empty (so the
# footer reads "dev") when HEAD is not on origin/main or the clone is shallow,
# so fetch main first. Set BUILD_NUMBER by hand only to override it.
git fetch origin main
BUILD_NUMBER=$(node scripts/build-number.mjs)

# 1. Build for the VPS architecture (arm64; an Apple Silicon Mac matches natively)
docker build --platform linux/arm64 \
  --build-arg NEXT_PUBLIC_SITE_URL="https://cankercore.com" \
  --build-arg BUILD_NUMBER=$BUILD_NUMBER \
  --build-arg BUILD_COMMIT=$SHA \
  -t canker-core:$SHA .

# 2. Stream it to the VPS.
#    Note: pushing to localhost:5000 through an SSH tunnel does NOT work when
#    Docker runs in a VM (colima) — the daemon's "localhost" is the VM's, not
#    your Mac's. Streaming over SSH sidesteps that entirely.
docker save canker-core:$SHA | gzip -1 | ssh deploy@100.124.64.106 "gunzip | docker load"

# 3. Push into the on-box registry on the Oracle server
ssh deploy@100.124.64.106 "docker tag canker-core:$SHA localhost:5000/canker-core:$SHA \
  && docker push -q localhost:5000/canker-core:$SHA"

# 4. Point the app at the new tag and redeploy (Coolify UI, or the API)
```

The registry is bound to `127.0.0.1:5000` and is not reachable from the
internet.

---

## Changing the public domain

The runtime half of the app is domain-agnostic: `SITE_URL` and
`BETTER_AUTH_URL` are plain runtime variables, and the browser auth client uses
its own origin.

The *static* half is not. Since the marketing pages became prerenderable, the
canonical tags, Open Graph URLs, `robots.txt` and `sitemap.xml` are written
during `next build` from `NEXT_PUBLIC_SITE_URL`. **A domain change therefore
needs a rebuild**, not just a restart — otherwise the new domain serves a
sitemap advertising the old one.

1. Point DNS for `cankercore.com` at `161.153.65.18` (currently it resolves to
   Vercel at `76.76.21.21`).
2. In Coolify, set the application's domain to `https://cankercore.com`, and
   update `SITE_URL` and `BETTER_AUTH_URL` to match.
3. Redeploy (restart). Traefik requests the certificate automatically.
4. Update the OAuth callback URLs with GitHub and Google.
5. Rebuild and ship an image with `NEXT_PUBLIC_SITE_URL` set to the new
   domain, then verify `/robots.txt` and `/sitemap.xml` name it.

---

## First-time setup

### 1. Create the Postgres service

In the Coolify dashboard: **+ New → Database → PostgreSQL 16**, in the same
project as the app so they share an internal network.

Note the internal connection string Coolify generates. It looks like:

```
postgresql://<user>:<password>@<service-name>:5432/<db>
```

Use the **internal** hostname, not a public one — the database should never be
exposed to the internet.

### 2. Apply the schema

Already done for the current deployment; these are the steps to repeat it.

Connect to the database and run `schema.sql`. From your machine, via the Coolify
terminal for the Postgres service, or over an SSH tunnel:

```bash
# Tunnel Postgres to localhost:5433
# (the Postgres port is not published on the host; use the container's IP from
#  docker inspect pm3dc7rqkojfdozptjx0vb41 on the server)
ssh -L 5433:<db container ip>:5432 deploy@100.124.64.106

# In another shell
psql "postgresql://<user>:<password>@127.0.0.1:5433/<db>" -v ON_ERROR_STOP=1 -f schema.sql
```

Or with the repo's helper:

```bash
DATABASE_URL="postgresql://..." npm run db:schema
```

### 3. Create the application

**+ New → Application → from GitHub**, pointing at this repo's `main` branch.
Coolify detects the `Dockerfile` and builds with it.

Set the domain (e.g. `cankercore.com`); Traefik requests the certificate
automatically once DNS points at `161.153.65.18`.

### 4. Environment variables

Set these in Coolify's **Environment Variables** panel. Mark the two
`NEXT_PUBLIC_*` values as **build-time** variables — they are inlined into the
client bundle and must exist during `npm run build`. Everything else is read at
runtime.

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | **Build-time.** Full public URL, no trailing slash. `https://cankercore.com`. Baked into canonicals, `sitemap.xml` and `robots.txt` — see the warning above |
| `DATABASE_URL` | Internal connection string from step 1 |
| `DATABASE_SSL` | `true` if the Postgres service terminates TLS |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32`. Changing it logs everyone out |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Optional, enables the GitHub button |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional, enables the Google button |
| `APPLE_CLIENT_ID` / `APPLE_TEAM_ID` / `APPLE_KEY_ID` / `APPLE_PRIVATE_KEY` | Sign in with Apple, all four or the button stays hidden: the Services ID `com.cankercore.signin` (return URL `https://cankercore.com/api/auth/callback/apple`), team `4J28Z4QS4C`, and the Sign in with Apple key for the primary App ID `com.cankercore.app` (its `.p8` on one line, line breaks as `\n`). The client secret is signed from the key at start-up (`lib/apple.ts`). `APPLE_APP_BUNDLE_ID` only if the app's bundle id ever changes |
| `SMTP_HOST` / `SMTP_PORT` | Defaults to `smtp.mail.me.com` / `587` |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | The mailbox that sends auth email |
| `EMAIL_FROM` | e.g. `Canker Core <no-reply@cankercore.com>` |

> Production startup requires both SMTP credentials and a valid port. Check
> delivery in a sandbox before switching the image tag. Only development
> servers may print local sign-in links when credentials are blank.

### 5. OAuth callback URLs

Register these with each provider:

```
https://<your-domain>/api/auth/callback/github
https://<your-domain>/api/auth/callback/google
```

---

## Ongoing operations

### Backups

Coolify can schedule Postgres backups per service — enable them. For an ad-hoc
dump, following the same SSH-streamed pattern maleq uses:

```bash
ssh deploy@100.124.64.106 \
  "docker exec pm3dc7rqkojfdozptjx0vb41 pg_dump -U <user> <db> --no-owner" \
  | gzip -1 > backups/canker-$(date +%Y%m%d_%H%M%S).sql.gz
```

### Schema changes

There is no migration framework. `schema.sql` is the source of truth and is
written to be re-runnable (`create table if not exists`, guarded `create type`).
For a change: edit `schema.sql`, then apply the corresponding `alter table`
against production by hand. Keep the two in step. One-off data migrations that
go with a schema change live in `migrations/` as dated SQL files; run them once,
in order, after deploying the code that expects them.

### Deploys

**Pushing to `main` does not deploy anything.** The application's build pack is
`dockerimage`, not a git source — Coolify runs whatever tag
`localhost:5000/canker-core` currently points at, and nothing watches the repo.

A deploy is the four steps under [Building and shipping an
image](#building-and-shipping-an-image), ending with the tag switch:

```bash
UUID=o1h0i2psbar7l5y4as4ra9di
SHA=$(git rev-parse --short HEAD)

# Token lives in the sibling house-finder repo; the API is only reachable
# from the server itself. The heredoc keeps it off the remote command line.
COOLIFY_TOKEN=$(grep -m1 '^COOLIFY_TOKEN=' ../house-finder/.env | cut -d= -f2- | tr -d "\"'")

ssh coolify 'bash -s' <<EOS
curl -sS -X PATCH "http://localhost:8000/api/v1/applications/$UUID" \
  -H "Authorization: Bearer $COOLIFY_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"docker_registry_image_tag": "$SHA"}'
curl -sS -X POST "http://localhost:8000/api/v1/deploy?uuid=$UUID" \
  -H "Authorization: Bearer $COOLIFY_TOKEN"
EOS
```

Rollback is the same tag switch pointed at the previous sha — the old image is
still in the registry, so there is nothing to rebuild.
