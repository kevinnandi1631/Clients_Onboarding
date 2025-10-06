"""
Django settings for the core project.
"""
import os
from pathlib import Path

# Build paths inside the project like this: BASE_DIR / 'subdir'.
# BASE_DIR is now the directory containing manage.py (e.g., /usr/src/app in container)
BASE_DIR = Path(__file__).resolve().parent.parent.parent # Adjusted path for core/settings.py

# SECURITY WARNING: keep the secret key used in production secret!
# Use environment variable in production
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'default-insecure-secret-key-for-dev')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.environ.get('DEBUG', 'True') == 'True'

# CRITICAL FIX: Allow the service name 'backend' and 'localhost' for development
ALLOWED_HOSTS = ['*', 'localhost', '127.0.0.1', 'backend']


# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third-party apps
    'rest_framework',
    'corsheaders',
    # Local apps
    # Assuming your application is named 'onboarding_forms'
    'onboarding_forms', 
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware', # Must be before CommonMiddleware
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'core.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'core.wsgi.application'


# Database Configuration
# Uses settings defined in .env and mapped in docker-compose.yml environment section
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('DB_NAME', 'form_system_db'), 
        'USER': os.environ.get('DB_USER', 'user'),           
        'PASSWORD': os.environ.get('DB_PASSWORD', 'password'), 
        # FIX: Changed default host from 'db' to '127.0.0.1' for local execution
        'HOST': os.environ.get('DB_HOST', '127.0.0.1'),             
        # FIX: Changed default port to '5433' to match docker-compose mapping 5433:5432
        'PORT': os.environ.get('DB_PORT', '5433'),
    }
}


# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',},
]


# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True


# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'

# DRF Settings
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny', # Adjust as project grows
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ]
}


# CORS Configuration for Frontend (Next.js running on port 3000)
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:3000')

CORS_ALLOWED_ORIGINS = [
    FRONTEND_URL,
    # Allow the host port 3000 for local development if the domain is localhost
    'http://localhost:3000', 
    'http://127.0.0.1:3000',
]


# =========================================================================
# CELERY Configuration (FIX for actserv_celery_worker)
# =========================================================================

# The broker is the Redis service defined in docker-compose.yml, accessible via its service name 'redis'
# Port is 6379 (internal port)
REDIS_HOST = os.environ.get('REDIS_HOST', 'redis')
REDIS_PORT = os.environ.get('REDIS_PORT', '6379')

# Use Redis as the message broker
CELERY_BROKER_URL = f'redis://{REDIS_HOST}:{REDIS_PORT}/0'

# Use Redis as the result backend (where Celery stores task states and results)
CELERY_RESULT_BACKEND = f'redis://{REDIS_HOST}:{REDIS_PORT}/0'

# List of modules to import when the Celery worker starts
# Assuming your tasks are defined in 'onboarding_forms.tasks'
CELERY_IMPORTS = ('onboarding_forms.tasks',) 

# Set a sensible timezone
CELERY_TIMEZONE = TIME_ZONE

# Task settings
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_ACCEPT_CONTENT = ['json']
CELERY_ENABLE_UTC = True
CELERY_TASK_TRACK_STARTED = True # Useful for monitoring

# =========================================================================

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
