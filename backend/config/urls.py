from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path

admin.site.site_header = "BALAI Tech admin"
admin.site.site_title = "BALAI Tech"


def healthz(request):
    """Liveness check for the host (Render). Does not touch the database."""
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("healthz/", healthz),
    path("admin/", admin.site.urls),
    path("api/", include("portfolio.urls")),
]
