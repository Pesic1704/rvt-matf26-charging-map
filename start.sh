#!/bin/sh
set -e
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "Missing .env file with OCM_API_KEY"
  exit 1
fi

docker compose up -d --wait ministack
docker compose up -d
./bin/npm install
./bin/npm run deploy
./bin/npm run invoke -- syncChargers
./bin/npm run upload