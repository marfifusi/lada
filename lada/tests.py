from datetime import timedelta

from django.test import TestCase
from django.urls import reverse

from lada.questionnaire import today_zurich


# Risposte minime di un questionario completo e valido.
def valid_answers(**overrides):
    data = {
        'copyright_known': 'yes',
        'rights_holder': 'yes',
        'people_identifiable': 'no',
        'share_none': 'no',
        'share_from_date': '',
        'distribute_none': 'no',
        'distribute_from_date': '',
        'reproduce_none': 'no',
        'reproduce_from_date': '',
        'access_none': 'no',
        'access_from_date': '',
        'sharealike': 'yes',
        'attribution_title': '',
        'attribution_creator': '',
        'attribution_link': '',
        'attribution_year': '',
    }
    data.update(overrides)
    return data


class SearchPageTests(TestCase):
    # Un invio valido mostra nome e valore dei campi ricevuti.
    def test_valid_post_lists_received_fields(self):
        response = self.client.post(reverse('search'), valid_answers(
            attribution_title='Lake samples',
            attribution_creator='USI',
            attribution_link='https://repository.example.org/dataset',
            attribution_year='2024',
        ))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'copyright_known')
        self.assertContains(response, 'Lake samples')
        self.assertContains(response, 'https://repository.example.org/dataset')
        self.assertNotContains(response, 'The submitted answers are not valid.')

    # Un campo fuori regola mostra solo il messaggio di errore.
    def test_invalid_post_shows_error(self):
        response = self.client.post(reverse('search'), valid_answers(
            copyright_known='no',
        ))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'The submitted answers are not valid.')
        self.assertNotContains(response, 'copyright_known')

    # Senza POST la pagina non elenca campi.
    def test_get_shows_error(self):
        response = self.client.get(reverse('search'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'The submitted answers are not valid.')

    # Un nome campo da operatore MongoDB viene rifiutato.
    def test_rejects_mongo_operator_field_name(self):
        payload = valid_answers()
        payload['$where'] = '1'
        response = self.client.post(reverse('search'), payload)
        self.assertContains(response, 'The submitted answers are not valid.')

    # Un URL javascript nei campi liberi viene rifiutato.
    def test_rejects_javascript_link(self):
        response = self.client.post(reverse('search'), valid_answers(
            attribution_link='javascript:alert(1)',
        ))
        self.assertContains(response, 'The submitted answers are not valid.')

    # Un byte nullo in un campo libero viene rifiutato.
    def test_rejects_null_byte_in_free_text(self):
        response = self.client.post(reverse('search'), valid_answers(
            attribution_title='Lake\x00samples',
        ))
        self.assertContains(response, 'The submitted answers are not valid.')

    # Su Access, No resta valido se prima non c'era una data, anche con scopi ereditati.
    def test_access_none_allowed_without_previous_date(self):
        payload = valid_answers()
        del payload['reproduce_none']
        payload.update({
            'reproduce_purpose_restriction': 'yes',
            'reproduce_purpose': 'research',
            'access_purpose_restriction': 'yes',
            'access_purpose': 'research',
        })
        response = self.client.post(reverse('search'), payload)
        self.assertContains(response, 'access_none')
        self.assertNotContains(response, 'The submitted answers are not valid.')

    # Su Access, gli scopi ereditati da soli non bastano: serve No oppure una data.
    def test_access_requires_none_or_date(self):
        payload = valid_answers()
        del payload['reproduce_none']
        del payload['access_none']
        payload.update({
            'reproduce_purpose_restriction': 'yes',
            'reproduce_purpose': 'research',
            'access_purpose_restriction': 'yes',
            'access_purpose': 'research',
        })
        response = self.client.post(reverse('search'), payload)
        self.assertContains(response, 'The submitted answers are not valid.')

    # Su Access, No non è valido se la domanda precedente aveva una data.
    def test_access_none_rejected_with_previous_date(self):
        tomorrow = (today_zurich() + timedelta(days=1)).isoformat()
        payload = valid_answers()
        del payload['share_none']
        del payload['distribute_none']
        del payload['reproduce_none']
        payload.update({
            'share_date_restriction': 'yes',
            'share_from_date': tomorrow,
            'distribute_date_restriction': 'yes',
            'distribute_from_date': tomorrow,
            'reproduce_date_restriction': 'yes',
            'reproduce_from_date': tomorrow,
        })
        response = self.client.post(reverse('search'), payload)
        self.assertContains(response, 'The submitted answers are not valid.')

    # I vincoli ereditati devono restare coerenti tra le azioni.
    def test_rejects_broken_inheritance(self):
        tomorrow = (today_zurich() + timedelta(days=1)).isoformat()
        later = (today_zurich() + timedelta(days=10)).isoformat()
        payload = valid_answers()
        del payload['share_none']
        del payload['distribute_none']
        payload.update({
            'share_date_restriction': 'yes',
            'share_from_date': tomorrow,
            'distribute_date_restriction': 'yes',
            'distribute_from_date': later,
        })
        response = self.client.post(reverse('search'), payload)
        self.assertContains(response, 'The submitted answers are not valid.')

    # Il testo libero arriva in pagina già escapato.
    def test_escapes_html_in_free_text(self):
        response = self.client.post(reverse('search'), valid_answers(
            attribution_title='<script>alert(1)</script>',
        ))
        self.assertContains(response, '&lt;script&gt;alert(1)&lt;/script&gt;')
        self.assertNotContains(response, '<script>alert(1)</script>')

    # Il form del questionario punta alla pagina search.
    def test_questionnaire_posts_to_search(self):
        response = self.client.get(reverse('data_contributor'))
        self.assertContains(response, f'action="{reverse("search")}"')
        self.assertContains(response, 'id="attribution-search"')
        self.assertContains(response, 'csrfmiddlewaretoken')
