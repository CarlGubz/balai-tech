"""Load starter content for the BALAI Tech site.

Safe to re-run: rows are matched by slug and updated, never duplicated.
Edit everything afterwards in the Django admin (/admin/).
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from portfolio.models import CompanyProfile, Project, Service

COMPANY = {
    "name": "BALAI Tech",
    "tagline": "The house of software",
    "description": (
        "BALAI Tech is a Philippine software company that builds web apps, desktop tools and AI systems "
        "for engineering, finance and growing businesses. We design, build and ship full-stack products "
        "end to end, from the database to the interface, with AI built in where it actually helps."
    ),
    "mission": (
        "To give engineers, traders and business owners software that feels like home: "
        "dependable, well built, and made around the way they already work."
    ),
    "meaning": "Balai means \u201chouse\u201d in Filipino. We are a house for software, and a home for your ideas.",
    "email": "",
    "location": "Philippines",
}

SERVICES = [
    {
        "slug": "cad-cam-cae",
        "title": "CAD/CAM/CAE Solutions",
        "order": 1,
        "summary": (
            "Engineering software for design, simulation and manufacturing: web and desktop tools that "
            "open, convert and analyse your models."
        ),
        "capabilities": [
            "CAD modelling and viewing in the browser and on desktop",
            "CAE: FEA pre/post-processing for the CalculiX solver",
            "CAM workflows and CNC toolpath tooling",
            "File conversion between CAD, CAE and CAM formats",
            "3D viewports, meshing and engineering automation",
        ],
        "note": "",
    },
    {
        "slug": "finance-forex-eas",
        "title": "Finance: Forex & Agentic EAs",
        "order": 2,
        "summary": (
            "Trading tools for forex traders and desks: Expert Advisors, AI agents that assist your "
            "strategy, and dashboards to test and monitor them."
        ),
        "capabilities": [
            "Custom Expert Advisors (EAs) for MetaTrader",
            "Agentic EAs: AI agents that research, signal and manage trades within your rules",
            "Backtesting and strategy analytics",
            "Risk controls, alerts and trade monitoring dashboards",
        ],
        "note": "We build tools to your strategy. Trading carries risk, and we do not give financial advice or promise returns.",
    },
    {
        "slug": "software-ai",
        "title": "Software Development & AI",
        "order": 3,
        "summary": (
            "Full-stack web applications and AI systems, from first prototype to production on the cloud."
        ),
        "capabilities": [
            "Full-stack web apps (TypeScript, React, Python, PostgreSQL)",
            "RAG chatbots and LLM-powered features",
            "Agentic systems and workflow automation",
            "Document AI and OCR pipelines",
            "Cloud deployment on Azure and other platforms",
        ],
        "note": "",
    },
]

PROJECTS = [
    {
        "slug": "gearhead-one",
        "service": "cad-cam-cae",
        "title": "Gearhead One",
        "summary": "One app for CAD, CAE and CAM that opens your files and converts between all three.",
        "description": (
            "A unified engineering suite, available as a web app and a standalone desktop app, with one "
            "consistent interface across design, simulation and manufacturing. Built on the open-source "
            "SolidCraft, FieldCraft and MitCad projects."
        ),
        "tech_stack": ["CAD", "CAE", "CAM", "Web + desktop"],
        "status": "in_progress",
        "is_featured": True,
        "order": 1,
    },
    {
        "slug": "gearhead-pro-max",
        "service": "cad-cam-cae",
        "title": "Gearhead Pro Max",
        "summary": "A refreshed FEA pre/post-processor for the CalculiX solver.",
        "description": (
            "A new edition of the open-source PrePoMax, with a new interface, a new compatible file format "
            "and every original feature kept."
        ),
        "tech_stack": ["CalculiX", "FEA"],
        "status": "in_progress",
        "order": 2,
    },
    {
        "slug": "fea-web-app",
        "service": "cad-cam-cae",
        "title": "FEA in the browser",
        "summary": "Finite element analysis from any browser: the solver runs on the server, the 3D view runs in yours.",
        "description": (
            "A client-server rebuild of a desktop FEA pre/post-processor. The CalculiX solver, OpenCASCADE "
            "geometry and Netgen/Gmsh meshing run server-side, while a React and TypeScript app with a "
            "VTK.js viewport runs in the browser."
        ),
        "tech_stack": ["React", "TypeScript", "VTK.js", "FastAPI", "PostgreSQL", "CalculiX"],
        "status": "in_progress",
        "is_featured": True,
        "order": 3,
    },
    {
        "slug": "hangtag-sku-extractor",
        "service": "software-ai",
        "title": "Hangtag SKU Extractor",
        "summary": "Upload a hangtag PDF and get its SKU read, stored and checked against your reference data.",
        "description": (
            "OCR reads the code under the barcode, extracts only the SKU segment, saves it, and compares it "
            "with other data sources to flag mismatches."
        ),
        "tech_stack": ["FastAPI", "TypeScript", "OCR", "PostgreSQL"],
        "status": "in_progress",
        "order": 4,
    },
    {
        "slug": "ai-back-office",
        "service": "software-ai",
        "title": "AI back office for small businesses",
        "summary": "Bookkeeping and admin help for Philippine small businesses, delivered through their accountants.",
        "description": "An AI back office that takes routine paperwork off small business owners and their accountants.",
        "tech_stack": ["AI", "Python", "TypeScript", "PostgreSQL"],
        "status": "concept",
        "is_featured": True,
        "order": 5,
    },
    {
        "slug": "university-portal",
        "service": "software-ai",
        "title": "Unified university portal",
        "summary": "One site for university news and services, with online enrollment and an AI FAQ chatbot.",
        "description": (
            "A redesign that brings separate university sites together, moves student enrollment online and "
            "adds a floating AI assistant that answers common questions."
        ),
        "tech_stack": ["Python", "React", "TypeScript", "PostgreSQL", "RAG"],
        "status": "concept",
        "order": 6,
    },
]


class Command(BaseCommand):
    help = "Create or update the starter company profile, services and projects."

    @transaction.atomic
    def handle(self, *args, **options):
        profile = CompanyProfile.objects.first()
        if profile is None:
            CompanyProfile.objects.create(**COMPANY)
            self.stdout.write("Created company profile")
        else:
            self.stdout.write("Company profile exists, left unchanged")

        services = {}
        for data in SERVICES:
            service, created = Service.objects.update_or_create(slug=data["slug"], defaults=data)
            services[service.slug] = service
            self.stdout.write(f"{'Created' if created else 'Updated'} service: {service.title}")

        for data in PROJECTS:
            data = {**data, "service": services[data["service"]]}
            project, created = Project.objects.update_or_create(slug=data["slug"], defaults=data)
            self.stdout.write(f"{'Created' if created else 'Updated'} project: {project.title}")

        self.stdout.write(self.style.SUCCESS("Seed complete. Add clients in the admin once they agree to be listed."))
