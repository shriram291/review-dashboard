#!/bin/sh
set -e

echo "Running database migrations..."
prisma migrate deploy

echo "Seeding database (skips if data already exists)..."
prisma db seed || echo "Seed completed (or skipped)."

echo "Starting Next.js server..."
exec node server.js
