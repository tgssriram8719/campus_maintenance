import os


class Config:
    DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD")
    DB_NAME = os.getenv("DB_NAME", "campus_maintenance")
    DB_PORT = int(os.getenv("DB_PORT", "3306"))
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")
