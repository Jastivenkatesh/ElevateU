from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from .config import API_ALLOWED_ORIGIN
from .db import init_db, db
from .schemas import FormIn
from .auth import get_current_user

app = FastAPI(title="Clerk + FastAPI + Mongo example")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[API_ALLOWED_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    init_db()
    await db.forms.create_index("email")

@app.post("/submit-form")
async def submit_form(payload: FormIn, user_payload = Depends(get_current_user)):
    doc = {
        "name": payload.name,
        "email": payload.email,
        "course": payload.course,
        "message": payload.message,
        "created_at": datetime.utcnow(),
        "clerk_claims": dict(user_payload) if user_payload else None
    }
    res = await db.forms.insert_one(doc)
    return {"inserted_id": str(res.inserted_id)}

@app.get("/forms")
async def list_forms(user_payload = Depends(get_current_user)):
    cursor = db.forms.find().sort("created_at", -1).limit(100)
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        doc.pop("_id", None)
        items.append(doc)
    return {"forms": items}
