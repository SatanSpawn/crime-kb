from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database import db
from app.helpers import serialize_doc
from typing import Optional

router = APIRouter()

@router.get("/")
async def get_victims(caseId: Optional[str] = None, skip: int = 0, limit: int = 20):
    query = {}
    if caseId:
        try:
            query["caseId"] = ObjectId(caseId)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid case ID")
    total = await db.victims.count_documents(query)
    cursor = db.victims.find(query).skip(skip).limit(limit)
    victims = [serialize_doc(doc) async for doc in cursor]
    return {"total": total, "victims": victims}

@router.get("/{victim_id}")
async def get_victim(victim_id: str):
    try:
        doc = await db.victims.find_one({"_id": ObjectId(victim_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Victim not found")
    return serialize_doc(doc)

@router.post("/")
async def create_victim(data: dict):
    result = await db.victims.insert_one(data)
    return {"id": str(result.inserted_id)}
