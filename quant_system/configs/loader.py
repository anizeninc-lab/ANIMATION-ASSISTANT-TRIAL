import os
from dotenv import load_dotenv

class ConfigLoader:
    def __init__(self, env_path: str = ".env.quant"):
        load_dotenv(env_path)

    def get_breeze_config(self) -> dict:
        return {
            "api_key": os.getenv("BREEZE_API_KEY"),
            "secret_key": os.getenv("BREEZE_SECRET_KEY"),
            "session_token": os.getenv("BREEZE_SESSION_TOKEN")
        }

    def get_upstox_config(self) -> dict:
        return {
            "api_key": os.getenv("UPSTOX_API_KEY"),
            "secret_key": os.getenv("UPSTOX_SECRET_KEY"),
            "access_token": os.getenv("UPSTOX_ACCESS_TOKEN")
        }

    def get_system_config(self) -> dict:
        return {
            "redis_host": os.getenv("REDIS_HOST", "localhost"),
            "redis_port": int(os.getenv("REDIS_PORT", 6379)),
            "db_url": os.getenv("DB_URL")
        }
