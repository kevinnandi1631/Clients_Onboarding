from django.contrib import admin
from .models import FormDefinition, FormSubmission, UploadedFile
import json

@admin.register(FormDefinition)
class FormDefinitionAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'created_at') 
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)} 

@admin.register(FormSubmission)
class FormSubmissionAdmin(admin.ModelAdmin):
    list_display = ('form_definition', 'submitted_by', 'submitted_at', 'submission_data_preview')
    list_filter = ('form_definition', 'submitted_at')
    search_fields = ('form_definition__name', 'data')
    readonly_fields = ('form_definition', 'submitted_by', 'data', 'submitted_at')
    
    def submission_data_preview(self, obj):
        # Display submitted JSON data nicely in the admin list view
        try:
            return json.dumps(obj.data, indent=2)
        except TypeError:
            return str(obj.data) # Fallback for non-JSON serializable objects
    submission_data_preview.short_description = 'Data'
    
    def has_add_permission(self, request): return False
    def has_change_permission(self, request, obj=None): return request.user.is_superuser

@admin.register(UploadedFile)
class UploadedFileAdmin(admin.ModelAdmin):
    list_display = ('original_filename', 'size', 'uploaded_at', 'submission')
    list_filter = ('uploaded_at',)
    search_fields = ('original_filename',)
    readonly_fields = ('submission', 'file', 'original_filename', 'uploaded_at', 'size')
