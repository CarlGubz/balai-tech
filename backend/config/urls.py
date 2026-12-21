from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "BALAI Tech admin"
admin.site.site_title = "BALAI Tech"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("portfolio.urls")),
]
