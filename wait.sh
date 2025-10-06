#!/bin/sh

wait.sh: Waits for the database to be available before running the command.
Arguments: $1 = DB_HOST, $2 = DB_PORT (passed from docker-compose.yml)
DB_HOST=1:−dbDB 
P
​
 ORT={2:-5432}
TIMEOUT=30

echo "Waiting for database host: $DB_HOST:$DB_PORT ..."

Use netcat (nc) to check if the port is open
i=0
while ! nc -z $DB_HOST DB 
P
​
 ORT;doi=((i+1))

CRITICAL FIX: Standard shell test syntax (no escaped brackets)
if [ $i -ge $TIMEOUT ]; then
echo "Database failed to start after $TIMEOUT seconds. Exiting."
exit 1
fi
sleep 1
done

echo "Database is up and running!"

Execute the main command passed to this script (python manage.py runserver ...)
shift 2 # Remove the host and port args passed to wait.sh
exec "$@"