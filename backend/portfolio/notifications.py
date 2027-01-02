import logging

from django.conf import settings
from django.core.mail import EmailMessage

logger = logging.getLogger(__name__)


def notify_new_inquiry(inquiry):
    """Email the site owner. A failed email never breaks the contact form."""
    if not (settings.EMAIL_HOST_USER and settings.INQUIRY_NOTIFY_EMAIL):
        return
    service = inquiry.service.title if inquiry.service else "Not sure yet"
    name = " ".join(inquiry.name.split())  # email subjects can't contain line breaks
    email = EmailMessage(
        subject=f"New inquiry from {name}",
        body=(
            f"Name: {name}\n"
            f"Email: {inquiry.email}\n"
            f"Company: {inquiry.company or '-'}\n"
            f"Service: {service}\n\n"
            f"{inquiry.message}"
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[settings.INQUIRY_NOTIFY_EMAIL],
        reply_to=[inquiry.email],
    )
    try:
        email.send()
    except OSError:  # includes SMTP errors and timeouts
        logger.exception("Could not send email for inquiry %s", inquiry.pk)
