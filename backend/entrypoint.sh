#!/bin/sh
set -e

echo "Waiting for database to be ready..."
until python -c "
import sys, psycopg2, os
from urllib.parse import urlparse
db_url = os.environ.get('DATABASE_URL', '')
if not db_url:
    sys.exit(0)
r = urlparse(db_url)
try:
    conn = psycopg2.connect(
        dbname=r.path[1:],
        user=r.username,
        password=r.password,
        host=r.hostname,
        port=r.port or 5432
    )
    conn.close()
    sys.exit(0)
except Exception as e:
    sys.exit(1)
"; do
  echo "PostgreSQL not available yet. Waiting 1 second..."
  sleep 1
done

echo "Running database migrations..."
alembic upgrade head

echo "Running initial data seed..."
python seed.py

echo "Starting FastAPI server on port 8000..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
