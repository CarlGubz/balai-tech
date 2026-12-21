from django.contrib import admin

from .models import Client, CompanyProfile, Inquiry, Project, Service


@admin.register(CompanyProfile)
class CompanyProfileAdmin(admin.ModelAdmin):
    list_display = ["name", "tagline", "updated_at"]

    def has_add_permission(self, request):
        return not CompanyProfile.objects.exists()


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ["title", "slug", "order"]
    list_editable = ["order"]
    prepopulated_fields = {"slug": ["title"]}


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ["name", "service", "is_public", "order"]
    list_filter = ["service", "is_public"]
    list_editable = ["is_public", "order"]
    search_fields = ["name"]


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["title", "service", "status", "year", "is_featured", "is_public", "order"]
    list_filter = ["service", "status", "is_featured", "is_public"]
    list_editable = ["status", "is_featured", "is_public", "order"]
    search_fields = ["title", "summary"]
    prepopulated_fields = {"slug": ["title"]}


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "company", "service", "created_at", "is_handled"]
    list_filter = ["is_handled", "service"]
    list_editable = ["is_handled"]
    readonly_fields = ["name", "email", "company", "service", "message", "created_at"]
    search_fields = ["name", "email", "company", "message"]
