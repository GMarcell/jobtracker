#!/bin/sh
set -e

echo "⏳ Waiting for database to be ready..."

# Loop until the database connection succeeds or timeout
TIMEOUT=60
ELAPSED=0
until npx prisma db push --skip-generate 2>/dev/null || [ $ELAPSED -ge $TIMEOUT ]; do
  echo "   Database not ready yet... (${ELAPSED}s)"
  sleep 2
  ELAPSED=$((ELAPSED + 2))
done

if [ $ELAPSED -ge $TIMEOUT ]; then
  echo "❌ Timed out waiting for database after ${TIMEOUT}s"
  exit 1
fi

echo "✅ Database is ready."

# Run pending migrations
echo "⏳ Running database migrations..."
npx prisma migrate deploy
echo "✅ Migrations complete."

# Generate Prisma client (ensures the binary is up to date)
npx prisma generate
echo "✅ Prisma client generated."

# Run seed if SEED_DATABASE is set to "true"
if [ "$SEED_DATABASE" = "true" ]; then
  echo "⏳ Seeding database..."
  npx tsx prisma/seed.ts
  echo "✅ Seed complete."
fi

# Execute the main container command
echo "🚀 Starting application..."
exec "$@"
