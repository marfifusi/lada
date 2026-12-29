# Impostazioni Django del progetto lada_project.
# Generate da django-admin startproject con Django 6.0.3.
# Documentazione: https://docs.djangoproject.com/en/6.0/topics/settings/
# Elenco completo: https://docs.djangoproject.com/en/6.0/ref/settings/

from pathlib import Path

# Percorsi del progetto: BASE_DIR è la cartella che contiene manage.py.
BASE_DIR = Path(__file__).resolve().parent.parent


# Impostazioni di sviluppo: non usarle così in produzione.
# https://docs.djangoproject.com/en/6.0/howto/deployment/checklist/

# Avviso di sicurezza: la secret key non va esposta in produzione.
SECRET_KEY = 'django-insecure-w+19u6nzap6r@k(*d$hd)y8wubfvd4p82(rr$u41lsmaq0wacj'

# Avviso di sicurezza: in produzione DEBUG deve restare spento.
DEBUG = True

ALLOWED_HOSTS = ['lada.usi.ch', '195.176.181.212', 'localhost', '127.0.0.1']


# Definizione dell'applicazione

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'lada.apps.LadaConfig',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'lada_project.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates']
        ,
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'lada_project.wsgi.application'


# Database
# https://docs.djangoproject.com/en/6.0/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


# Validazione delle password
# https://docs.djangoproject.com/en/6.0/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internazionalizzazione
# https://docs.djangoproject.com/en/6.0/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'Europe/Zurich'

USE_I18N = True

USE_TZ = True


# File statici (CSS, JavaScript, immagini)
# https://docs.djangoproject.com/en/6.0/howto/static-files/

STATIC_URL = 'static/'
