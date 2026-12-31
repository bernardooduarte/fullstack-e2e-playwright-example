#!/usr/bin/env bash
# Sobe o backend em modo de produção e confere que nenhuma rota de reset responde.
set -euo pipefail
cd "$(dirname "$0")/.."

docker build -q -t e2e-backend-prod -f backend/Dockerfile.e2e backend > /dev/null
id=$(docker run -d --rm -p 127.0.0.1:3101:3001 -e NODE_ENV=production \
  -e DATABASE_URL=postgresql://none@localhost/none e2e-backend-prod)
trap 'docker stop "$id" > /dev/null' EXIT

for path in /api/testing/reset /reset; do
  status=$(curl -s -o /dev/null -w '%{http_code}' --retry 10 --retry-all-errors --retry-delay 1 \
    -X POST "http://127.0.0.1:3101$path")
  echo "POST $path em produção: $status"
  [ "$status" = 404 ]
done
