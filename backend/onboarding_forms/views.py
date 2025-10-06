from rest_framework import viewsets, permissions
from .models import FormDefinition, FormSubmission, UploadedFile
from .serializers import FormDefinitionSerializer, FormSubmissionSerializer, UploadedFileSerializer

class FormDefinitionViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows form definitions to be viewed or edited.
    Uses 'slug' for URL lookups.
    """
    queryset = FormDefinition.objects.all().order_by('-created_at')
    serializer_class = FormDefinitionSerializer
    permission_classes = [permissions.AllowAny] 
    lookup_field = 'slug' 

class FormSubmissionViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows form submissions to be viewed or created.
    """
    queryset = FormSubmission.objects.all().order_by('-submitted_at')
    serializer_class = FormSubmissionSerializer
    permission_classes = [permissions.AllowAny] 
    
    def get_serializer_context(self):
        """
        Injects the FormDefinition instance into the serializer's context 
        for submission validation.
        """
        context = super().get_serializer_context()
        
        if self.request.method == 'POST':
            # Assumes the POST data will contain 'form_definition_id'
            form_def_id = self.request.data.get('form_definition_id')
            if form_def_id:
                try:
                    form_definition = FormDefinition.objects.get(pk=form_def_id)
                    context['form_definition'] = form_definition
                except FormDefinition.DoesNotExist:
                    # Let the serializer handle the ID validation failure
                    pass
        return context


class UploadedFileViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows uploaded files to be viewed or created.
    """
    queryset = UploadedFile.objects.all().order_by('-uploaded_at')
    serializer_class = UploadedFileSerializer
    permission_classes = [permissions.AllowAny]
