from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter

# The main DRF API root router
router = DefaultRouter()
# Note: You can register other app routers here if they don't use the 'onboarding_forms' base path

urlpatterns = [
    path('admin/', admin.site.urls),
    # Include the Django REST Framework's authentication paths (for login/logout)
    path('api-auth/', include('rest_framework.urls')),
    
    # ----------------------------------------------------------------------
    # CRITICAL FIX: Include the URLs for the 'onboarding_forms' application under /api/
    # ----------------------------------------------------------------------
    path('api/', include('onboarding_forms.urls')), # FIXED: Pointing to the correct app
    
    # You might want to register a root view here if you want a cleaner API root.
]
