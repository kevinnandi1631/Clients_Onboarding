FROM python:3.10-slim-bullseye

# Set environment variables
ENV PYTHONUNBUFFERED 1
ENV DJANGO_SETTINGS_MODULE core.settings

# Set work directory
WORKDIR /app

# Install dependencies
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        libpq-dev \
        bash \
        postgresql-client \
        # FIX: Install netcat for the docker-entrypoint.sh health check
        netcat-openbsd \ 
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file and install python packages
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . /app

# Ensure the entrypoint script is executable
RUN chmod +x /app/docker-entrypoint.sh

# The container entrypoint is the shell script which handles service waiting.
ENTRYPOINT ["/app/docker-entrypoint.sh"]

# Default command executed when container starts (handled by the service definition in docker-compose.yml)
CMD ["python", "manage.py", "runserver", "0.0.0.0:8001"]
