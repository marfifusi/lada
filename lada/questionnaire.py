# Rivalida in Python le risposte del questionario e ripulisce i campi liberi.
# I controlli restano anche se JavaScript ha già filtrato l'invio.

from datetime import date, datetime
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

# Fuso usato dal questionario per la data minima.
SWISS_TZ = ZoneInfo('Europe/Zurich')

# Codici paese ammessi nei vincoli di luogo, più l'Unione europea.
ISO_ALPHA2 = {
    'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AR', 'AS', 'AT', 'AU', 'AW', 'AX', 'AZ',
    'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN', 'BO', 'BQ', 'BR',
    'BS', 'BT', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG', 'CH', 'CI', 'CK', 'CL', 'CM',
    'CN', 'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ', 'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ',
    'EC', 'EE', 'EG', 'ER', 'ES', 'ET', 'FI', 'FJ', 'FK', 'FM', 'FO', 'FR', 'GA', 'GB', 'GD',
    'GE', 'GF', 'GG', 'GH', 'GI', 'GL', 'GM', 'GN', 'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW',
    'GY', 'HK', 'HN', 'HR', 'HT', 'HU', 'ID', 'IE', 'IL', 'IM', 'IN', 'IQ', 'IR', 'IS', 'IT',
    'JE', 'JM', 'JO', 'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ',
    'LA', 'LB', 'LC', 'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME',
    'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU', 'MV',
    'MW', 'MX', 'MY', 'MZ', 'NA', 'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU',
    'NZ', 'OM', 'PA', 'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PN', 'PR', 'PS', 'PT', 'PW',
    'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW', 'SA', 'SB', 'SC', 'SD', 'SE', 'SG', 'SH', 'SI',
    'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST', 'SV', 'SX', 'SY', 'SZ', 'TC', 'TD',
    'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO', 'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG',
    'US', 'UY', 'UZ', 'VA', 'VC', 'VE', 'VG', 'VI', 'VN', 'VU', 'WF', 'WS', 'XK', 'YE', 'YT',
    'ZA', 'ZM', 'ZW',
}
PLACE_CODES = ISO_ALPHA2 | {'EU'}

# Scopi ammessi per i vincoli sulle azioni.
PURPOSE_VALUES = {'non-commercial', 'research', 'teaching'}

# Azioni in ordine: ognuna può ereditare i vincoli della precedente.
ACTION_PREFIXES = ('share', 'distribute', 'reproduce', 'access')

# Campi a valore singolo, con i valori chiusi quando non sono testo libero.
SINGLE_CHOICE_FIELDS = {
    'copyright_known': {'yes', 'no'},
    'rights_holder': {'yes', 'no', 'unsure'},
    'existing_license': {'yes', 'no'},
    'people_identifiable': {'yes', 'no'},
    'personal_data_permission': {'yes', 'no'},
    'sharealike': {'yes', 'no'},
}

# Caselle delle quattro azioni: nome campo -> valore atteso.
ACTION_FLAG_FIELDS = {}
for _prefix in ACTION_PREFIXES:
    ACTION_FLAG_FIELDS[f'{_prefix}_none'] = 'no'
    ACTION_FLAG_FIELDS[f'{_prefix}_purpose_restriction'] = 'yes'
    ACTION_FLAG_FIELDS[f'{_prefix}_date_restriction'] = 'yes'
    if _prefix != 'access':
        ACTION_FLAG_FIELDS[f'{_prefix}_place_restriction'] = 'yes'
        ACTION_FLAG_FIELDS[f'{_prefix}_except_restriction'] = 'yes'

# Campi a più valori: scopi e luoghi.
MULTI_VALUE_FIELDS = set()
for _prefix in ACTION_PREFIXES:
    MULTI_VALUE_FIELDS.add(f'{_prefix}_purpose')
    if _prefix != 'access':
        MULTI_VALUE_FIELDS.add(f'{_prefix}_place')
        MULTI_VALUE_FIELDS.add(f'{_prefix}_except_place')

DATE_FIELDS = {f'{prefix}_from_date' for prefix in ACTION_PREFIXES}

# Campi liberi: testo, URL e anno. Sono quelli da ripulire prima di un uso futuro con MongoDB.
FREE_TEXT_LIMITS = {
    'attribution_title': 300,
    'attribution_creator': 300,
    'attribution_link': 2000,
    'attribution_year': 4,
}

ALLOWED_FIELDS = (
    set(SINGLE_CHOICE_FIELDS)
    | set(ACTION_FLAG_FIELDS)
    | MULTI_VALUE_FIELDS
    | DATE_FIELDS
    | set(FREE_TEXT_LIMITS)
)

# Token CSRF di Django: arriva con il form, ma non è una risposta del questionario.
CSRF_FIELD = 'csrfmiddlewaretoken'

# Ordine di lettura dei campi ricevuti, uguale a quello del questionario.
DISPLAY_ORDER = [
    'copyright_known',
    'rights_holder',
    'existing_license',
    'people_identifiable',
    'personal_data_permission',
]
for _prefix in ACTION_PREFIXES:
    DISPLAY_ORDER.extend([
        f'{_prefix}_none',
        f'{_prefix}_purpose_restriction',
        f'{_prefix}_purpose',
        f'{_prefix}_date_restriction',
        f'{_prefix}_from_date',
    ])
    if _prefix != 'access':
        DISPLAY_ORDER.extend([
            f'{_prefix}_place_restriction',
            f'{_prefix}_place',
            f'{_prefix}_except_restriction',
            f'{_prefix}_except_place',
        ])
DISPLAY_ORDER.extend([
    'sharealike',
    'attribution_title',
    'attribution_creator',
    'attribution_link',
    'attribution_year',
])

ERROR_MESSAGE = 'The submitted answers are not valid.'


# Oggi in Svizzera, come data confrontabile con i campi date.
def today_zurich():
    return datetime.now(SWISS_TZ).date()


# True se il testo contiene byte nulli o altri caratteri di controllo.
def has_control_chars(value):
    return any(ord(char) < 32 or ord(char) == 127 for char in value)


# True se il nome campo può diventare un operatore o un percorso MongoDB.
def is_unsafe_field_name(name):
    return (not isinstance(name, str)) or name.startswith('$') or '.' in name or '\x00' in name


# Ripulisce un campo libero e lo lascia come stringa semplice, mai come oggetto.
def clean_free_text(value, max_length):
    if not isinstance(value, str):
        return None
    if '\x00' in value or has_control_chars(value):
        return None
    cleaned = value.strip()
    if len(cleaned) > max_length:
        return None
    return cleaned


# Un URL è ammesso solo se è http o https e ha un host.
def is_safe_http_url(value):
    parsed = urlparse(value)
    if parsed.scheme not in {'http', 'https'}:
        return False
    if not parsed.netloc or parsed.username or parsed.password:
        return False
    if has_control_chars(value) or any(char.isspace() for char in value):
        return False
    return True


# Legge il POST come soli campi noti e soli valori stringa.
def read_posted_fields(post_data):
    received = {}
    for name in post_data.keys():
        if name == CSRF_FIELD:
            token_values = post_data.getlist(name)
            if len(token_values) != 1 or not isinstance(token_values[0], str):
                return None
            continue
        if is_unsafe_field_name(name) or name not in ALLOWED_FIELDS:
            return None
        values = post_data.getlist(name)
        if not values or any(not isinstance(value, str) for value in values):
            return None
        if any('\x00' in value for value in values):
            return None
        received[name] = values
    return received


# Un campo a valore singolo: assente, oppure una sola stringa tra quelle ammesse.
def single_value(received, name, allowed=None, required=False):
    values = received.get(name)
    if not values:
        return '' if not required else None
    if len(values) != 1:
        return None
    value = values[0]
    if allowed is not None and value not in allowed:
        return None
    return value


# Più valori distinti, tutti nella lista chiusa.
def multi_values(received, name, allowed):
    values = received.get(name, [])
    if len(values) != len(set(values)):
        return None
    if any(value not in allowed for value in values):
        return None
    return values


# Data ISO valida, non precedente a oggi in Svizzera.
def parse_iso_date(value):
    if not value:
        return None
    try:
        parsed = date.fromisoformat(value)
    except ValueError:
        return None
    if parsed.isoformat() != value:
        return None
    if parsed < today_zurich():
        return None
    return parsed


# Legge i vincoli di una delle quattro azioni.
def read_action(received, prefix):
    has_place = prefix != 'access'
    none_value = single_value(received, f'{prefix}_none', {'no'})
    purpose_flag = single_value(received, f'{prefix}_purpose_restriction', {'yes'})
    date_flag = single_value(received, f'{prefix}_date_restriction', {'yes'})
    place_flag = single_value(received, f'{prefix}_place_restriction', {'yes'}) if has_place else ''
    except_flag = single_value(received, f'{prefix}_except_restriction', {'yes'}) if has_place else ''
    if None in {none_value, purpose_flag, date_flag, place_flag, except_flag}:
        return None

    purposes = multi_values(received, f'{prefix}_purpose', PURPOSE_VALUES)
    places = multi_values(received, f'{prefix}_place', PLACE_CODES) if has_place else []
    excepts = multi_values(received, f'{prefix}_except_place', PLACE_CODES) if has_place else []
    if purposes is None or places is None or excepts is None:
        return None

    date_raw = single_value(received, f'{prefix}_from_date')
    if date_raw is None:
        return None
    if date_raw and has_control_chars(date_raw):
        return None

    none_checked = none_value == 'no'
    purpose_checked = purpose_flag == 'yes'
    date_checked = date_flag == 'yes'
    place_checked = place_flag == 'yes'
    except_checked = except_flag == 'yes'
    restriction_checked = purpose_checked or date_checked or place_checked or except_checked

    if not has_place:
        # Su Access, No esclude solo la data. Gli scopi ereditati possono restare.
        if none_checked and (date_checked or date_raw):
            return None
        if not none_checked and not date_checked:
            return None
    else:
        # Serve No, oppure almeno un vincolo, e le due cose non stanno insieme.
        if none_checked == restriction_checked:
            return None
        if none_checked and (purposes or date_raw or places or excepts):
            return None
    if purpose_checked and not purposes:
        return None
    if not purpose_checked and purposes:
        return None
    if date_checked:
        parsed_date = parse_iso_date(date_raw)
        if parsed_date is None:
            return None
    else:
        if date_raw:
            return None
        parsed_date = None
    if place_checked and not places:
        return None
    if not place_checked and places:
        return None
    if except_checked and not excepts:
        return None
    if not except_checked and excepts:
        return None
    if place_checked and except_checked:
        return None

    return {
        'none': none_checked,
        'purposes': purposes,
        'date': parsed_date,
        'places': places,
        'excepts': excepts,
        'has_place': has_place,
    }


# I vincoli di un'azione devono rispettare quelli dell'azione precedente.
def inherits_previous(previous, current):
    # Su Access, No si blocca solo se la domanda precedente aveva una data.
    if not current['has_place']:
        if previous['date'] and current['none']:
            return False
    else:
        previous_restricted = bool(
            previous['purposes'] or previous['date'] or previous['places'] or previous['excepts']
        )
        if previous_restricted and current['none']:
            return False
    if previous['purposes']:
        if not set(previous['purposes']).issubset(current['purposes']):
            return False
    if previous['date']:
        if current['date'] is None or current['date'] > previous['date']:
            return False
    if current['has_place'] and previous['places']:
        if not set(previous['places']).issubset(current['places']):
            return False
        if current['excepts']:
            return False
    if current['has_place'] and previous['excepts']:
        if not current['excepts'] or not set(current['excepts']).issubset(previous['excepts']):
            return False
        if current['places']:
            return False
    return True


# Prepara l'elenco nome/valore da mostrare, solo con stringhe già ripulite.
def display_fields(cleaned):
    rows = []
    for name in DISPLAY_ORDER:
        if name not in cleaned:
            continue
        value = cleaned[name]
        if isinstance(value, list):
            shown = ', '.join(value)
        else:
            shown = value
        rows.append({'name': name, 'value': shown})
    return rows


# Rivalida tutto il questionario. In caso di errore non restituisce i valori grezzi.
def validate_questionnaire(post_data):
    received = read_posted_fields(post_data)
    if received is None:
        return None, ERROR_MESSAGE

    cleaned = {}

    copyright_known = single_value(
        received, 'copyright_known', SINGLE_CHOICE_FIELDS['copyright_known'], required=True
    )
    rights_holder = single_value(
        received, 'rights_holder', SINGLE_CHOICE_FIELDS['rights_holder'], required=True
    )
    existing_license = single_value(
        received, 'existing_license', SINGLE_CHOICE_FIELDS['existing_license']
    )
    people_identifiable = single_value(
        received, 'people_identifiable', SINGLE_CHOICE_FIELDS['people_identifiable'], required=True
    )
    personal_permission = single_value(
        received, 'personal_data_permission', SINGLE_CHOICE_FIELDS['personal_data_permission']
    )
    sharealike = single_value(
        received, 'sharealike', SINGLE_CHOICE_FIELDS['sharealike'], required=True
    )
    if None in {
        copyright_known,
        rights_holder,
        existing_license,
        people_identifiable,
        personal_permission,
        sharealike,
    }:
        return None, ERROR_MESSAGE

    # Solo un percorso completo può arrivare a Search.
    if copyright_known != 'yes':
        return None, ERROR_MESSAGE
    if rights_holder != 'yes':
        return None, ERROR_MESSAGE
    if existing_license:
        return None, ERROR_MESSAGE
    if people_identifiable == 'yes':
        if personal_permission != 'yes':
            return None, ERROR_MESSAGE
    elif personal_permission:
        return None, ERROR_MESSAGE

    cleaned['copyright_known'] = copyright_known
    cleaned['rights_holder'] = rights_holder
    cleaned['people_identifiable'] = people_identifiable
    if personal_permission:
        cleaned['personal_data_permission'] = personal_permission
    cleaned['sharealike'] = sharealike

    previous_action = None
    for prefix in ACTION_PREFIXES:
        action = read_action(received, prefix)
        if action is None:
            return None, ERROR_MESSAGE
        if previous_action is not None and not inherits_previous(previous_action, action):
            return None, ERROR_MESSAGE
        previous_action = action

        if action['none']:
            cleaned[f'{prefix}_none'] = 'no'
        if action['purposes']:
            cleaned[f'{prefix}_purpose_restriction'] = 'yes'
            cleaned[f'{prefix}_purpose'] = action['purposes']
        if action['date'] is not None:
            cleaned[f'{prefix}_date_restriction'] = 'yes'
            cleaned[f'{prefix}_from_date'] = action['date'].isoformat()
        elif f'{prefix}_from_date' in received:
            cleaned[f'{prefix}_from_date'] = ''
        if action['places']:
            cleaned[f'{prefix}_place_restriction'] = 'yes'
            cleaned[f'{prefix}_place'] = action['places']
        if action['excepts']:
            cleaned[f'{prefix}_except_restriction'] = 'yes'
            cleaned[f'{prefix}_except_place'] = action['excepts']

    title_raw = single_value(received, 'attribution_title')
    creator_raw = single_value(received, 'attribution_creator')
    link_raw = single_value(received, 'attribution_link')
    year_raw = single_value(received, 'attribution_year')
    if None in {title_raw, creator_raw, link_raw, year_raw}:
        return None, ERROR_MESSAGE

    title = clean_free_text(title_raw, FREE_TEXT_LIMITS['attribution_title'])
    creator = clean_free_text(creator_raw, FREE_TEXT_LIMITS['attribution_creator'])
    link = clean_free_text(link_raw, FREE_TEXT_LIMITS['attribution_link'])
    year = clean_free_text(year_raw, FREE_TEXT_LIMITS['attribution_year'])
    if None in {title, creator, link, year}:
        return None, ERROR_MESSAGE
    if link and not is_safe_http_url(link):
        return None, ERROR_MESSAGE
    if year and (not year.isascii() or not year.isdigit() or len(year) != 4):
        return None, ERROR_MESSAGE

    cleaned['attribution_title'] = title
    cleaned['attribution_creator'] = creator
    cleaned['attribution_link'] = link
    cleaned['attribution_year'] = year

    return display_fields(cleaned), None
