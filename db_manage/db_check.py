# Si collega a MongoDB, verifica il database lada e ne elenca le collection.

import sys
from pathlib import Path

from pymongo import MongoClient
from pymongo.errors import PyMongoError

# Consente di lanciare questo file direttamente (python db_manage/db_check.py).
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from db_info.db_info import DB_AUTH

TARGET_DB = 'lada'


# Apre un client MongoDB con le credenziali di db_info.
def connect():
    return MongoClient(
        host=DB_AUTH['address'],
        username=DB_AUTH['user'],
        password=DB_AUTH['password'],
        authSource=DB_AUTH['auth_database'],
        serverSelectionTimeoutMS=8000,
    )


# Restituisce True se il database lada esiste, e ne stampa le collection.
def check_lada(client):
    client.admin.command('ping')
    database_names = client.list_database_names()

    if TARGET_DB not in database_names:
        print(f'Database "{TARGET_DB}" not found.')
        print(f'Available databases: {database_names}')
        return False

    collections = client[TARGET_DB].list_collection_names()
    print(f'Database "{TARGET_DB}" found.')
    if collections:
        print(f'Collections in "{TARGET_DB}":')
        for name in collections:
            print(f'  - {name}')
    else:
        print(f'No collections found in "{TARGET_DB}".')
    return True


# Apre la connessione, controlla lada e chiude il client.
def main():
    client = None
    try:
        client = connect()
        ok = check_lada(client)
        return 0 if ok else 1
    except PyMongoError as exc:
        print(f'MongoDB connection failed: {exc}')
        return 1
    finally:
        if client is not None:
            client.close()


if __name__ == '__main__':
    sys.exit(main())
