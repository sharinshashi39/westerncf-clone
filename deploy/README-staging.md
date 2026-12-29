# WesternCF Staging Deployment

One small server (2 GB RAM is plenty) runs everything:
Next.js site/admin + Express CMS API in one container, Caddy in front for
automatic HTTPS. MongoDB stays on Atlas (already live, 64 pages).

## What you need

1. A server: DigitalOcean / Hetzner / any Ubuntu 24.04 VPS with Docker.
   (Hetzner CX22 ≈ €4.5/mo, DigitalOcean basic ≈ $12/mo — either is fine.)
2. A domain/subdomain pointed at the server IP, e.g. `staging.westerncf.com`
   (A record). Caddy gets the HTTPS certificate automatically.
3. MongoDB Atlas: add the server IP to Atlas Network Access allowlist.

## Deploy (on the server)

```bash
git clone <repo> westerncf && cd westerncf
cp deploy/.env.staging.example deploy/.env.staging   # fill real values
echo "STAGING_DOMAIN=staging.westerncf.com" > deploy/.env
bash deploy/deploy.sh
```

Then open `https://staging.westerncf.com/admin/login`.

## Update later

```bash
git pull && bash deploy/deploy.sh
```

## Notes

- Uploads persist in the `uploads` Docker volume (survives redeploys).
  Move to cloud storage (S3/Cloudinary) before production scale.
- `.env.staging` and `deploy/.env` are server-only, never committed.
- Admin password/session secret: use fresh strong values for staging,
  different from local dev.
- No git push happens without the owner's permission; deployment uses
  whatever code is on the server.
