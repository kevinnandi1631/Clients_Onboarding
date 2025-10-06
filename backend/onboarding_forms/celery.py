import os
from celery import Celery

# Set the default Django settings module for the 'celery' program.
# Assuming your Django project is named 'core'
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

# Create a Celery application instance
# 'core' is the name of the Celery instance, often matching the project name
app = Celery('core')

# Load task settings from django settings file (CELERY_BROKER_URL, etc.)
# The namespace='CELERY' means all Celery configuration keys should start with 'CELERY_'
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks in all installed apps (looking for a tasks.py file)
app.autodiscover_tasks()
