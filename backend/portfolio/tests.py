from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Inquiry


class PortfolioApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_portfolio", verbosity=0)

    def setUp(self):
        self.api = APIClient()

    def test_company(self):
        res = self.api.get("/api/company/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["name"], "BALAI Tech")

    def test_services_have_project_counts(self):
        res = self.api.get("/api/services/")
        data = {s["slug"]: s for s in res.json()}
        self.assertEqual(set(data), {"cad-cam-cae", "finance-forex-eas", "software-ai"})
        self.assertEqual(data["cad-cam-cae"]["project_count"], 3)
        self.assertEqual(data["finance-forex-eas"]["project_count"], 0)

    def test_project_filter(self):
        res = self.api.get("/api/projects/?service=software-ai")
        self.assertTrue(all(p["service"] == "software-ai" for p in res.json()))
        res = self.api.get("/api/projects/gearhead-one/")
        self.assertEqual(res.json()["status_label"], "In progress")

    def test_inquiry_create_and_honeypot(self):
        ok = self.api.post("/api/inquiries/", {
            "name": "Ana", "email": "ana@example.com", "service": "finance-forex-eas", "message": "Need an EA",
        }, format="json")
        self.assertEqual(ok.status_code, 201)
        bot = self.api.post("/api/inquiries/", {
            "name": "Bot", "email": "b@example.com", "message": "x", "website": "spam.example",
        }, format="json")
        self.assertEqual(bot.status_code, 400)
        self.assertEqual(Inquiry.objects.count(), 1)
