from urllib.parse import parse_qs, urlparse
import mysql.connector
from config import Config

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None
    dict_row = None

_schema_initialized = False


def is_postgres():
    url = Config.DATABASE_URL.lower()
    return url.startswith("postgres://") or url.startswith("postgresql://")


def get_db_connection():
    if is_postgres():
        if psycopg is None:
            raise RuntimeError(
                "psycopg is required when DATABASE_URL points to PostgreSQL"
            )
        conn_url = Config.DATABASE_URL
        if conn_url.startswith("postgres://"):
            conn_url = "postgresql://" + conn_url[len("postgres://"):]
        return psycopg.connect(conn_url, row_factory=dict_row)

    if Config.DATABASE_URL.lower().startswith("mysql://"):
        parsed = urlparse(Config.DATABASE_URL)
        query = parse_qs(parsed.query)
        ssl_disabled = query.get("ssl-mode", [""])[0].lower() == "disabled"
        return mysql.connector.connect(
            host=parsed.hostname or Config.DB_HOST,
            user=parsed.username or Config.DB_USER,
            password=parsed.password or Config.DB_PASSWORD,
            database=(parsed.path or "").lstrip("/") or Config.DB_NAME,
            port=parsed.port or Config.DB_PORT,
            ssl_disabled=ssl_disabled,
        )

    return mysql.connector.connect(
        host=Config.DB_HOST,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        port=Config.DB_PORT,
    )


def open_dict_cursor(connection):
    if is_postgres():
        return connection.cursor()
    return connection.cursor(dictionary=True)


def ensure_schema():
    global _schema_initialized
    if _schema_initialized:
        return

    connection = get_db_connection()
    cursor = None

    try:
        cursor = open_dict_cursor(connection)
        if is_postgres():
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS maintenance_requests (
                    request_id SERIAL PRIMARY KEY,
                    location VARCHAR(100) NOT NULL,
                    description VARCHAR(255) NOT NULL,
                    status VARCHAR(20) NOT NULL DEFAULT 'open'
                )
                """
            )
        else:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS maintenance_requests (
                    request_id INT PRIMARY KEY AUTO_INCREMENT,
                    location VARCHAR(100) NOT NULL,
                    description VARCHAR(255) NOT NULL,
                    status VARCHAR(20) NOT NULL DEFAULT 'open'
                )
                """
            )
        connection.commit()
        _schema_initialized = True
    except Exception:
        connection.rollback()
        raise
    finally:
        if cursor is not None:
            cursor.close()
        connection.close()
