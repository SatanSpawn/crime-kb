from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database import db
from app.helpers import serialize_doc
from typing import Optional

router = APIRouter()

@router.get("/")
async def get_suspects(caseId: Optional[str] = None, status: Optional[str] = None, skip: int = 0, limit: int = 20):
    query = {}
    if caseId:
        try:
            query["caseId"] = ObjectId(caseId)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid case ID")
    if status:
        query["status"] = status
    total = await db.suspects.count_documents(query)
    cursor = db.suspects.find(query).skip(skip).limit(limit)
    suspects = [serialize_doc(doc) async for doc in cursor]
    return {"total": total, "suspects": suspects}

@router.get("/{suspect_id}")
async def get_suspect(suspect_id: str):
    try:
        doc = await db.suspects.find_one({"_id": ObjectId(suspect_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Suspect not found")
    return serialize_doc(doc)

@router.post("/")
async def create_suspect(data: dict):
    result = await db.suspects.insert_one(data)
    return {"id": str(result.inserted_id)}

@router.patch("/{suspect_id}")
async def update_suspect(suspect_id: str, data: dict):
    try:
        result = await db.suspects.update_one({"_id": ObjectId(suspect_id)}, {"$set": data})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"updated": True}
