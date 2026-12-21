FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN DJANGO_SECRET_KEY=build python manage.py collectstatic --noinput
EXPOSE 8000
# PORT is set by Render (defaults to 8000 for docker compose).
# WEB_CONCURRENCY sets the Gunicorn worker count (keep it low on small/free instances).
CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed_portfolio && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers ${WEB_CONCURRENCY:-3} --timeout 60"]
