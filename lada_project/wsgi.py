# Configurazione WSGI del progetto lada_project.
# Espone l'applicazione WSGI nella variabile application.
# Documentazione: https://docs.djangoproject.com/en/6.0/howto/deployment/wsgi/

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'lada_project.settings')

application = get_wsgi_application()
