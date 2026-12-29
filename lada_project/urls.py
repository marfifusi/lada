# Configurazione degli URL del progetto lada_project.
# urlpatterns associa gli URL alle view.
# Documentazione: https://docs.djangoproject.com/en/6.0/topics/http/urls/

from django.contrib import admin
from django.urls import path
from django.urls import include
from django.views.generic import RedirectView
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('lada/', include('lada.urls')),
    # La radice del sito reindirizza all'app lada.
    path('', RedirectView.as_view(url='lada/', permanent=True)),
] + static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
