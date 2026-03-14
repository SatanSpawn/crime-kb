from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId
from app.database import db
from app.helpers import serialize_doc
from typing import Optional

router = APIRouter()

@router.get("/")
async def get_cases(
    status: Optional[str] = None,
    crimeType: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
):
    query = {}
    if status:
        query["status"] = status
    if crimeType:
        query["crimeType"] = crimeType
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"caseNumber": {"$regex": search, "$options": "i"}},
            {"summary": {"$regex": search, "$options": "i"}},
        ]

    total = await db.cases.count_documents(query)
    cursor = db.cases.find(query).sort("dateOpened", -1).skip(skip).limit(limit)
    cases = [serialize_doc(doc) async for doc in cursor]
    return {"total": total, "cases": cases}


@router.get("/{case_id}")
async def get_case(case_id: str):
    try:
        oid = ObjectId(case_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid case ID")

    pipeline = [
        {"$match": {"_id": oid}},
        {"$lookup": {"from": "locations", "localField": "locationId", "foreignField": "_id", "as": "location"}},
        {"$lookup": {"from": "investigators", "localField": "leadInvestigatorId", "foreignField": "_id", "as": "leadInvestigator"}},
        {"$lookup": {"from": "suspects", "localField": "suspectIds", "foreignField": "_id", "as": "suspects"}},
        {"$lookup": {"from": "victims", "localField": "victimIds", "foreignField": "_id", "as": "victims"}},
        {"$lookup": {"from": "evidence", "localField": "evidenceIds", "foreignField": "_id", "as": "evidence"}},
        {"$addFields": {
            "location": {"$arrayElemAt": ["$location", 0]},
            "leadInvestigator": {"$arrayElemAt": ["$leadInvestigator", 0]},
        }},
    ]
    cursor = db.cases.aggregate(pipeline)
    docs = [doc async for doc in cursor]
    if not docs:
        raise HTTPException(status_code=404, detail="Case not found")
    return serialize_doc(docs[0])


@router.post("/")
async def create_case(data: dict):
    result = await db.cases.insert_one(data)
    return {"id": str(result.inserted_id)}


@router.patch("/{case_id}")
async def update_case(case_id: str, data: dict):
    try:
        oid = ObjectId(case_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid case ID")
    result = await db.cases.update_one({"_id": oid}, {"$set": data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"updated": True}


@router.delete("/{case_id}")
async def delete_case(case_id: str):
    try:
        oid = ObjectId(case_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid case ID")
    result = await db.cases.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"deleted": True}
