from django.shortcuts import render
from django.views.decorators.http import require_http_methods

from .questionnaire import ERROR_MESSAGE, validate_questionnaire


# Mostra la descrizione del progetto
def index(request):
    context = {}
    return render(request, 'index.html', context=context)


# Mostra la pagina per chi pubblica i dati di ricerca
def data_contributor(request):
    context = {}
    return render(request, 'data_contributor.html', context=context)


# Mostra il disclaimer sul perché la piattaforma non offre CC0
def disclaimer(request):
    return render(request, 'disclaimer.html')


# Riceve il questionario, lo rivalida e per ora mostra i campi oppure un errore.
@require_http_methods(['GET', 'POST'])
def search(request):
    if request.method != 'POST':
        return render(request, 'search.html', {'error': ERROR_MESSAGE})

    fields, error = validate_questionnaire(request.POST)
    if error:
        return render(request, 'search.html', {'error': error})
    return render(request, 'search.html', {'fields': fields})