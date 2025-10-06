import logging
from celery import shared_task
# Assuming your FormSubmission and FormDefinition models are imported
from .models import FormSubmission, FormDefinition

logger = logging.getLogger(__name__)

# Note: The 'backend' container needs to see the Celery app defined in core/celery.py
@shared_task(bind=True, max_retries=3)
def notify_admin_task(self, submission_id):
    """
    Fetches submission data and notifies admins asynchronously (Requirement 3).
    
    Uses 'bind=True' to allow access to self (for retries).
    """
    try:
        # Fetch the submission and its related form definition
        submission = FormSubmission.objects.select_related('form_definition').get(id=submission_id)
        form = submission.form_definition
        
        # 1. Compile summary message
        # Extract the client's name from the data, if available in the schema
        client_name = submission.data.get('full_name', 'Anonymous User')
        
        summary = (
            f"--- NEW FORM SUBMISSION ---\n"
            f"Form: {form.name} (Slug: {form.slug})\n"
            f"Client Name: {client_name}\n"
            f"Submission ID: {submission_id}\n"
            f"Data Summary: {submission.data}\n"
            f"Timestamp: {submission.submitted_at}\n"
        )
        
        # 2. Simulate Notification Sending
        # In a real app, you would integrate SMTP (for email) or a service like Twilio/Slack/etc.
        # For now, we log the complete summary to the console for verification.
        logger.info(summary)
        
        # 3. Update submission status after successful notification
        submission.status = 'notified'
        submission.save(update_fields=['status'])
        
        logger.info(f"Successfully notified admin for submission {submission_id}.")

    except FormSubmission.DoesNotExist:
        logger.error(f"Submission ID {submission_id} not found for notification.")
    
    except Exception as exc:
        # Implement exponential backoff for retries if the notification channel (or DB lookup) fails
        logger.warning(f"Notification attempt {self.request.retries + 1} failed for submission {submission_id}: {exc}")
        # Retry in 1, 2, or 4 minutes
        raise self.retry(exc=exc, countdown=60 * (2 ** self.request.retries)) 
