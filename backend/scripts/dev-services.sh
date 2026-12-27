#!/bin/sh
# Starts the project's local MySQL (port 3307, apart from any other MySQL) and Redis.
# Stop them with: npm run services:stop
BREW="$(brew --prefix)"
SOCK=/tmp/study-to-scroll-mysql.sock
if [ "$1" = stop ]; then
  "$BREW/opt/mysql/bin/mysqladmin" -u root --socket="$SOCK" shutdown
  "$BREW/bin/redis-cli" -p 6379 shutdown nosave
  exit
fi
if ! "$BREW/opt/mysql/bin/mysqladmin" -u root --socket="$SOCK" ping >/dev/null 2>&1; then
  nohup "$BREW/opt/mysql/bin/mysqld" --datadir="$BREW/var/mysql" --port=3307 --bind-address=127.0.0.1 \
    --socket="$SOCK" --mysqlx=OFF --log-error="$BREW/var/mysql/study-to-scroll.err" >/dev/null 2>&1 &
fi
"$BREW/bin/redis-cli" ping >/dev/null 2>&1 ||
  "$BREW/bin/redis-server" --daemonize yes --bind 127.0.0.1 --port 6379 --dir "$BREW/var" >/dev/null
i=0
until "$BREW/opt/mysql/bin/mysqladmin" -u root --socket="$SOCK" ping >/dev/null 2>&1; do
  i=$((i + 1)); [ $i -ge 30 ] && { echo "MySQL did not start. See $BREW/var/mysql/study-to-scroll.err"; exit 1; }
  sleep 1
done
echo "MySQL on 3307 and Redis on 6379 are ready"
