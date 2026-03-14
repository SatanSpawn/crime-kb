from fastapi import APIRouter, HTTPException
from bson import ObjectId
from app.database import db
from app.helpers import serialize_doc

router = APIRouter()

@router.get("/")
async def get_locations(skip: int = 0, limit: int = 20):
    total = await db.locations.count_documents({})
    cursor = db.locations.find({}).skip(skip).limit(limit)
    locations = [serialize_doc(doc) async for doc in cursor]
    return {"total": total, "locations": locations}

@router.get("/{location_id}")
async def get_location(location_id: str):
    try:
        doc = await db.locations.find_one({"_id": ObjectId(location_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if not doc:
        raise HTTPException(status_code=404, detail="Location not found")
    return serialize_doc(doc)

@router.post("/")
async def create_location(data: dict):
    result = await db.locations.insert_one(data)
    return {"id": str(result.inserted_id)}
