#!/bin/sh

# This script waits for the database and redis to be available before running 
# the main Django/Celery command.

# Function to wait for a service (uses 'db' and 'redis' service names)
wait_for_service() {
    HOST=$1
    PORT=$2
    echo "Waiting for $HOST:$PORT to be ready..."
    
    timeout=60
    while ! nc -z $HOST $PORT; do
        sleep 1
        timeout=$((timeout - 1))
        if [ "$timeout" -eq 0 ]; then
            echo "Error: $HOST:$PORT not available after 60 seconds."
            exit 1
        fi
        # Add a ping check to see if the hostname is resolvable at all
        if [ "$timeout" -lt 55 ]; then
            ping -c 1 $HOST > /dev/null 2>&1 || echo "Warning: Hostname $HOST not yet resolved."
        fi
    done
    echo "$HOST:$PORT is ready."
}

# --- WAIT FOR DEPENDENCIES ---
# Wait for PostgreSQL
wait_for_service db 5432

# Wait for Redis
wait_for_service redis 6379


# --- RUN COMMAND ---
# Execute the main command passed to the container (e.g., 'celery -A core worker -l info')
exec "$@"
