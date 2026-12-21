from django.db import models


class CompanyProfile(models.Model):
    """Single row describing the company. Edit it in the Django admin."""

    name = models.CharField(max_length=120, default="BALAI Tech")
    tagline = models.CharField(max_length=200)
    description = models.TextField()
    mission = models.TextField(blank=True)
    meaning = models.CharField(max_length=255, blank=True, help_text="Story behind the name")
    email = models.EmailField(blank=True)
    location = models.CharField(max_length=120, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "company profile"

    def __str__(self) -> str:
        return self.name


class Service(models.Model):
    """An industry / line of work, e.g. CAD/CAM/CAE Solutions."""

    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=120)
    summary = models.TextField()
    capabilities = models.JSONField(default=list, blank=True)
    note = models.CharField(max_length=255, blank=True, help_text="Optional disclaimer shown under the card")
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self) -> str:
        return self.title


class Client(models.Model):
    name = models.CharField(max_length=160)
    service = models.ForeignKey(Service, on_delete=models.SET_NULL, null=True, blank=True, related_name="clients")
    website = models.URLField(blank=True)
    logo_url = models.URLField(blank=True)
    testimonial = models.TextField(blank=True)
    testimonial_author = models.CharField(max_length=160, blank=True)
    is_public = models.BooleanField(default=True, help_text="Only show clients who agreed to be listed")
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self) -> str:
        return self.name


class Project(models.Model):
    class Status(models.TextChoices):
        COMPLETED = "completed", "Completed"
        IN_PROGRESS = "in_progress", "In progress"
        CONCEPT = "concept", "Concept"

    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=160)
    summary = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    service = models.ForeignKey(Service, on_delete=models.PROTECT, related_name="projects")
    client = models.ForeignKey(Client, on_delete=models.SET_NULL, null=True, blank=True, related_name="projects")
    tech_stack = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.IN_PROGRESS)
    year = models.PositiveSmallIntegerField(null=True, blank=True)
    link = models.URLField(blank=True)
    is_featured = models.BooleanField(default=False)
    is_public = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "-year", "title"]

    def __str__(self) -> str:
        return self.title


class Inquiry(models.Model):
    """A message sent from the website's contact form."""

    name = models.CharField(max_length=120)
    email = models.EmailField()
    company = models.CharField(max_length=160, blank=True)
    service = models.ForeignKey(Service, on_delete=models.SET_NULL, null=True, blank=True, related_name="inquiries")
    message = models.TextField(max_length=4000)
    created_at = models.DateTimeField(auto_now_add=True)
    is_handled = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "inquiries"

    def __str__(self) -> str:
        return f"{self.name} <{self.email}>"
