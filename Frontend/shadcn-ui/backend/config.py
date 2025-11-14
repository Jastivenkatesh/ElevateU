import os
from dotenv import load_dotenv

load_dotenv()

CLERK_SECRET_KEY = os.getenv("CLERK_SECRET_KEY", "")
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DBNAME = os.getenv("MONGODB_DBNAME", "myappdb")
API_ALLOWED_ORIGIN = os.getenv("API_ALLOWED_ORIGIN", "http://localhost:3000")
