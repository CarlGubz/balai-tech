from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ClientViewSet, CompanyView, InquiryCreateView, ProjectViewSet, ServiceViewSet

router = DefaultRouter()
router.register("services", ServiceViewSet, basename="service")
router.register("projects", ProjectViewSet, basename="project")
router.register("clients", ClientViewSet, basename="client")

urlpatterns = [
    path("company/", CompanyView.as_view(), name="company"),
    path("inquiries/", InquiryCreateView.as_view(), name="inquiry-create"),
    path("", include(router.urls)),
]
