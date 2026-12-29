from django.urls import path
from . import views

# Percorsi dell'app lada: home, questionario e disclaimer.
urlpatterns = [
    path('', views.index, name='index'),
    path('data_contributor/', views.data_contributor, name='data_contributor'),
    path('disclaimer/', views.disclaimer, name='disclaimer'),
]
