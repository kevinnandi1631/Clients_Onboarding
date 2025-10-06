from django.db import models
from django.contrib.auth.models import User
from django.db.models import JSONField # Ensure the correct JSONField import

class FormDefinition(models.Model):
    """
    Defines the structure and schema for a dynamic onboarding form.
    Stores the entire form structure (fields, rules) as a single JSON object.
    """
    name = models.CharField(max_length=255, unique=True, help_text="User-friendly name of the form (e.g., 'KYC Form')")
    slug = models.SlugField(unique=True, help_text="A URL-friendly, unique identifier for the form (e.g., 'kyc-form').")
    
    # CRITICAL: The core field that stores the dynamic structure as a JSON list of field objects.
    schema = JSONField(default=list, help_text="JSON schema (list of fields) defining the form structure.")
    
    description = models.TextField(blank=True, help_text="A brief explanation of the form's purpose.")
    is_active = models.BooleanField(default=True, help_text="Only active forms can be submitted.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Form Definition"
        verbose_name_plural = "Form Definitions"
        ordering = ['name']

    def __str__(self):
        return self.name

class FormSubmission(models.Model):
    """
    Stores the data submitted by a user for a specific form.
    """
    form_definition = models.ForeignKey(
        FormDefinition, 
        related_name='form_submissions', 
        on_delete=models.CASCADE
    )
    
    submitted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, help_text="User who submitted the form (if logged in).")
    submitted_at = models.DateTimeField(auto_now_add=True)
    
    # Submission Data: Stores a snapshot of the submitted data.
    data = JSONField(default=dict, help_text="JSON object containing submitted field data.")
    status = models.CharField(max_length=50, default='pending') 

    class Meta:
        verbose_name = "Form Submission"
        verbose_name_plural = "Form Submissions"
        ordering = ['-submitted_at']

    def __str__(self):
        return f"Submission for {self.form_definition.name} on {self.submitted_at.strftime('%Y-%m-%d %H:%M')}"

class UploadedFile(models.Model):
    """
    Stores metadata for documents uploaded by clients, linked to a submission.
    """
    submission = models.ForeignKey(
        'FormSubmission', 
        on_delete=models.CASCADE, 
        related_name='files',
        null=True, blank=True
    )
    # Changed to FileField for local/development file handling
    file = models.FileField(upload_to='uploads/%Y/%m/%d/')
    original_filename = models.CharField(max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    size = models.IntegerField(help_text="File size in bytes.")
    
    def __str__(self):
        return self.original_filename
