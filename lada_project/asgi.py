# Configurazione ASGI del progetto lada_project.
# Espone l'applicazione ASGI nella variabile application.
# Documentazione: https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'lada_project.settings')

application = get_asgi_application()
