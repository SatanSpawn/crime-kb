from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database import db
from app.helpers import serialize_doc

router = APIRouter()

@router.get("/")
async def get_investigators(skip: int = 0, limit: int = 20):
    total = await db.investigators.count_documents({})
    cursor = db.investigators.find({}).skip(skip).limit(limit)
    investigators = [serialize_doc(doc) async for doc in cursor]
    return {"total": total, "investigators": investigators}

@router.get("/{investigator_id}")
async def get_investigator(investigator_id: str):
    try:
        doc = await db.investigators.find_one({"_id": ObjectId(investigator_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Investigator not found")
    return serialize_doc(doc)

@router.post("/")
async def create_investigator(data: dict):
    result = await db.investigators.insert_one(data)
    return {"id": str(result.inserted_id)}
