from rest_framework import serializers

from .models import Client, CompanyProfile, Inquiry, Project, Service


class CompanyProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyProfile
        fields = ["name", "tagline", "description", "mission", "meaning", "email", "location"]


class ServiceSerializer(serializers.ModelSerializer):
    project_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Service
        fields = ["slug", "title", "summary", "capabilities", "note", "project_count"]


class ClientSerializer(serializers.ModelSerializer):
    service = serializers.SlugRelatedField(slug_field="slug", read_only=True)

    class Meta:
        model = Client
        fields = ["id", "name", "service", "website", "logo_url", "testimonial", "testimonial_author"]


class ProjectSerializer(serializers.ModelSerializer):
    service = serializers.SlugRelatedField(slug_field="slug", read_only=True)
    service_title = serializers.CharField(source="service.title", read_only=True)
    client_name = serializers.SerializerMethodField()
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Project
        fields = [
            "slug", "title", "summary", "description", "service", "service_title",
            "client_name", "tech_stack", "status", "status_label", "year", "link", "is_featured",
        ]

    def get_client_name(self, obj: Project) -> str | None:
        return obj.client.name if obj.client and obj.client.is_public else None


class InquirySerializer(serializers.ModelSerializer):
    service = serializers.SlugRelatedField(
        slug_field="slug", queryset=Service.objects.all(), required=False, allow_null=True
    )
    # Honeypot: real people leave this empty; bots tend to fill it.
    website = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Inquiry
        fields = ["name", "email", "company", "service", "message", "website"]

    def validate_website(self, value: str) -> str:
        if value:
            raise serializers.ValidationError("Invalid submission.")
        return value

    def create(self, validated_data):
        validated_data.pop("website", None)
        return super().create(validated_data)
