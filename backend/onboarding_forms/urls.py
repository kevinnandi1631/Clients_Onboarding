from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import FormDefinitionViewSet, FormSubmissionViewSet, UploadedFileViewSet

router = DefaultRouter()

# Register the Form Definition routes. URLs: /api/forms/ and /api/forms/dynamic-onboarding/
router.register(r'forms', FormDefinitionViewSet, basename='form-definition')

# Register the Submission routes. URLs: /api/submissions/
router.register(r'submissions', FormSubmissionViewSet, basename='form-submission')

# Register the File Upload routes. URLs: /api/files/
router.register(r'files', UploadedFileViewSet, basename='uploaded-file')

urlpatterns = [
    path('', include(router.urls)),
]
