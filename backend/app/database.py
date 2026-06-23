from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client: AsyncIOMotorClient | None = None
db = None


async def connect_db():
    global client, db
    try:
        client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=3000)
        db = client[settings.database_name]
        await client.admin.command("ping")
    except Exception:
        client = None
        db = None


async def close_db():
    global client
    if client:
        client.close()


def get_db():
    return db
