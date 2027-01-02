from django.db.models import Count, Q
from rest_framework import generics, mixins, viewsets
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Client, CompanyProfile, Project, Service
from .notifications import notify_new_inquiry
from .serializers import (
    ClientSerializer,
    CompanyProfileSerializer,
    InquirySerializer,
    ProjectSerializer,
    ServiceSerializer,
)


class CompanyView(APIView):
    def get(self, request):
        profile = CompanyProfile.objects.first()
        if profile is None:
            return Response({"detail": "Company profile not set up yet."}, status=404)
        return Response(CompanyProfileSerializer(profile).data)


class ServiceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ServiceSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Service.objects.annotate(
            project_count=Count("projects", filter=Q(projects__is_public=True))
        ).order_by("order", "title")  # Meta.ordering is ignored on GROUP BY queries


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProjectSerializer
    lookup_field = "slug"

    def get_queryset(self):
        qs = Project.objects.filter(is_public=True).select_related("service", "client")
        service = self.request.query_params.get("service")
        if service:
            qs = qs.filter(service__slug=service)
        if self.request.query_params.get("featured") == "true":
            qs = qs.filter(is_featured=True)
        return qs


class ClientViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ClientSerializer
    queryset = Client.objects.filter(is_public=True).select_related("service")


class InquiryCreateView(mixins.CreateModelMixin, generics.GenericAPIView):
    serializer_class = InquirySerializer
    authentication_classes = []  # public form: ignore admin login cookies, which would require a CSRF token
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "inquiries"

    def perform_create(self, serializer):
        notify_new_inquiry(serializer.save())

    def post(self, request, *args, **kwargs):
        response = self.create(request, *args, **kwargs)
        response.data = {"detail": "Thanks! We'll get back to you soon."}
        return response
