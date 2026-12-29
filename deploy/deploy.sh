#!/usr/bin/env bash
# Run on the staging server from the repo root: bash deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."
test -f deploy/.env.staging || { echo "Missing deploy/.env.staging (see .env.staging.example)"; exit 1; }
test -f deploy/.env || { echo "Missing deploy/.env with STAGING_DOMAIN=your.domain"; exit 1; }
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
docker compose -f deploy/docker-compose.yml --env-file deploy/.env ps
echo "Deployed. Check: curl -I https://$(grep STAGING_DOMAIN deploy/.env | cut -d= -f2)/admin/login"
