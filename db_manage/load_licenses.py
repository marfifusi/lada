# Carica i file JSON delle licenze da policies/licenses nella collection lada.licenses.

import json
import sys
from pathlib import Path

from pymongo import MongoClient
from pymongo.errors import PyMongoError

# Consente di lanciare questo file direttamente (python db_manage/load_licenses.py).
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from db_info.db_info import DB_AUTH

TARGET_DB = 'lada'
TARGET_COLLECTION = 'licenses'
LICENSES_DIR = PROJECT_ROOT / 'policies' / 'licenses'


# Apre un client MongoDB con le credenziali di db_info.
def connect():
    return MongoClient(
        host=DB_AUTH['address'],
        username=DB_AUTH['user'],
        password=DB_AUTH['password'],
        authSource=DB_AUTH['auth_database'],
        serverSelectionTimeoutMS=8000,
    )


# Chiede se svuotare la collection licenses quando contiene già documenti.
def ask_empty_collection():
    answer = input(
        f'Collection "{TARGET_COLLECTION}" is not empty. '
        'Do you want to empty it? [yes/no]: '
    ).strip().lower()
    return answer in {'yes', 'y'}


# Crea licenses se manca; se non è vuota, la svuota solo dopo conferma.
def prepare_collection(db):
    collections = db.list_collection_names()

    # Collection assente: si crea e si passa al caricamento.
    if TARGET_COLLECTION not in collections:
        db.create_collection(TARGET_COLLECTION)
        print(f'Collection "{TARGET_COLLECTION}" created.')
        return True

    collection = db[TARGET_COLLECTION]
    # Collection già presente e vuota: si può caricare senza chiedere nulla.
    if collection.count_documents({}) == 0:
        print(f'Collection "{TARGET_COLLECTION}" found and empty.')
        return True

    # Collection con documenti: senza un sì esplicito lo script si ferma.
    if not ask_empty_collection():
        print('Aborted: collection was left unchanged.')
        return False

    deleted = collection.delete_many({}).deleted_count
    print(f'Collection "{TARGET_COLLECTION}" emptied ({deleted} documents removed).')
    return True


# Elenca i JSON della cartella principale delle licenze, senza entrare nelle sottocartelle.
def license_files():
    return sorted(LICENSES_DIR.glob('*.json'))


# Inserisce ogni file JSON come documento, senza modificarne il contenuto.
def load_licenses(collection):
    files = license_files()
    if not files:
        print(f'No JSON license files found in "{LICENSES_DIR}".')
        return False

    inserted = 0
    for path in files:
        with path.open(encoding='utf-8') as handle:
            document = json.load(handle)
        collection.insert_one(document)
        inserted += 1
        print(f'Loaded {path.name}')

    print(f'Inserted {inserted} licenses into "{TARGET_DB}.{TARGET_COLLECTION}".')
    return True


# Collega MongoDB, prepara la collection e carica le licenze.
def main():
    client = None
    try:
        client = connect()
        client.admin.command('ping')

        # Senza il database lada lo script non crea nulla e termina.
        if TARGET_DB not in client.list_database_names():
            print(f'Database "{TARGET_DB}" not found. Aborting.')
            return 1

        print(f'Database "{TARGET_DB}" found.')
        db = client[TARGET_DB]

        if not prepare_collection(db):
            return 1

        ok = load_licenses(db[TARGET_COLLECTION])
        return 0 if ok else 1
    except (OSError, json.JSONDecodeError, PyMongoError) as exc:
        print(f'Failed to load licenses: {exc}')
        return 1
    finally:
        if client is not None:
            client.close()


if __name__ == '__main__':
    sys.exit(main())
