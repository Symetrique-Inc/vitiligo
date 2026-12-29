#!/bin/sh
# Daily MySQL backup for OneVitiligo: one compressed dump per day in /backups, the newest
# $BACKUP_KEEP_DAYS days kept. The password comes from MYSQL_PWD (not on the command line).
# A volume is not a backup on its own: copy the files in ./backups off the server too.
set -eu

KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"

backup_once() {
  stamp=$(date -u +%Y%m%d-%H%M)
  file="/backups/onevitiligo-${stamp}.sql.gz"
  if mysqldump -h "$DB_HOST" -P "$DB_PORT" -u root --single-transaction --quick --routines --triggers --no-tablespaces \
       --databases "$DB_NAME" | gzip > "${file}.part"; then
    mv "${file}.part" "$file"
    echo "$(date -u) backup ok: $file ($(du -h "$file" | cut -f1))"
  else
    rm -f "${file}.part"
    echo "$(date -u) BACKUP FAILED" >&2
  fi
  find /backups -name 'onevitiligo-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
}

mkdir -p /backups
echo "Backups every 24 h, keeping ${KEEP_DAYS} days."
while true; do
  backup_once
  sleep 86400
done
