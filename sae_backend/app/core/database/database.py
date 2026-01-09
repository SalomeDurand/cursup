import os

import mariadb
from dotenv import load_dotenv

load_dotenv()

try:
    conn = mariadb.connect(
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT")),
    )
    cursor = conn.cursor()
    print("Valeur cursor :" + cursor)
except mariadb.Error as e:
    print("erreur de connexion :" + str(e))
