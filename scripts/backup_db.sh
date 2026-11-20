#!/usr/bin/env bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR" || exit 1

source .env

if [ -z "$POSTGRES_USER" ] || [ -z "$POSTGRES_DB" ] || [ -z "$POSTGRES_PASSWORD" ]; then
  echo "Missing database settings in .env" >&2
  exit 1
fi

BACKUP_DIR="$ROOT_DIR/backups"
RETENTION_DAYS=7
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql.gz"
TEMP_SQL="$BACKUP_DIR/backup_$TIMESTAMP.sql"

mkdir -p "$BACKUP_DIR"

echo "Backing up $POSTGRES_DB to $BACKUP_FILE"
if docker compose exec -T -e PGPASSWORD="$POSTGRES_PASSWORD" db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" >"$TEMP_SQL"; then
  gzip "$TEMP_SQL"
  echo "Backup saved"
else
  echo "Backup failed" >&2
  rm -f "$TEMP_SQL"
  exit 1
fi

echo "Deleting backups older than $RETENTION_DAYS days"
find "$BACKUP_DIR" -maxdepth 1 -type f -name 'backup_*.sql.gz' -mtime "+$RETENTION_DAYS" -print -delete
