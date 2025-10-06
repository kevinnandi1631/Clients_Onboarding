# This will make sure the app is always imported when Django starts
#from .celery import app as celery_app

#__all__ = ('celery_app',)

# onboarding_forms/__init__.py

# This makes sure the app is always imported when Django starts so that shared_task will work.
from .celery import app as celery_app