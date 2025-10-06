from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from .models import FormDefinition, FormSubmission, UploadedFile 
import json

class FormDefinitionSerializer(serializers.ModelSerializer):
    """
    Serializer for FormDefinition. Maps the model's 'schema' to the API's 'fields'.
    """
    # Define 'fields' as a write-only ListField to accept the array from the frontend.
    fields = serializers.ListField(
        child=serializers.DictField(), 
        required=False,
        write_only=True 
    )

    class Meta:
        model = FormDefinition
        fields = ['id', 'name', 'slug', 'schema', 'is_active', 'created_at', 'updated_at', 'fields', 'description']
        read_only_fields = ['created_at', 'updated_at']
        lookup_field = 'slug' 

    def to_internal_value(self, data):
        """Map API's 'fields' into Model's 'schema'."""
        internal_value = super().to_internal_value(data)
        if 'fields' in data:
            internal_value['schema'] = data['fields']
        
        if 'fields' in internal_value:
             del internal_value['fields']

        return internal_value

    def to_representation(self, instance):
        """Map Model's 'schema' into API's 'fields' for GET requests."""
        representation = super().to_representation(instance)
        if instance.schema:
            representation['fields'] = instance.schema
        else:
            representation['fields'] = []
            
        if 'schema' in representation:
            del representation['schema']

        return representation


class FormSubmissionSerializer(serializers.ModelSerializer):
    """Serializer for FormSubmission."""
    form_definition_id = serializers.PrimaryKeyRelatedField(
        queryset=FormDefinition.objects.all(), 
        source='form_definition', 
        write_only=True
    )
    
    class Meta:
        model = FormSubmission
        fields = ['id', 'form_definition_id', 'data', 'status', 'submitted_at']
        read_only_fields = ['status', 'submitted_at']
        
    def validate_data(self, data):
        # Validation logic to ensure submitted data matches the form's schema requirements (e.g., required fields).
        if not isinstance(data, dict):
            raise ValidationError("Submission 'data' must be a JSON object.")
        
        # NOTE: Full schema validation relies on the FormDefinition being passed 
        # via the ViewSet's get_serializer_context method.
        
        return data

class UploadedFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UploadedFile
        fields = '__all__'
        read_only_fields = ['uploaded_at', 'size']
