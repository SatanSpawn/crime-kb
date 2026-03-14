from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database import db
from app.helpers import serialize_doc
from typing import Optional

router = APIRouter()

@router.get("/")
async def get_evidence(caseId: Optional[str] = None, type: Optional[str] = None, skip: int = 0, limit: int = 20):
    query = {}
    if caseId:
        try:
            query["caseId"] = ObjectId(caseId)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid case ID")
    if type:
        query["type"] = type
    total = await db.evidence.count_documents(query)
    cursor = db.evidence.find(query).skip(skip).limit(limit)
    evidence = [serialize_doc(doc) async for doc in cursor]
    return {"total": total, "evidence": evidence}

@router.get("/{evidence_id}")
async def get_evidence_item(evidence_id: str):
    try:
        doc = await db.evidence.find_one({"_id": ObjectId(evidence_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Evidence not found")
    return serialize_doc(doc)

@router.post("/")
async def create_evidence(data: dict):
    result = await db.evidence.insert_one(data)
    return {"id": str(result.inserted_id)}
