from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from bson.errors import InvalidId
from typing import Optional
import os
from dotenv import load_dotenv
from models import (
    Case, CaseCreate, CaseUpdate,
    Suspect, SuspectCreate,
    Victim, VictimCreate,
    Evidence, EvidenceCreate,
    Location, LocationCreate,
    Investigator, InvestigatorCreate,
    PyObjectId
)

load_dotenv()

app = FastAPI(title="Crime Cases Knowledge Base API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "crime_kb")

@app.on_event("startup")
async def startup():
    app.mongodb_client = AsyncIOMotorClient(MONGO_URL)
    app.db = app.mongodb_client[DB_NAME]

@app.on_event("shutdown")
async def shutdown():
    app.mongodb_client.close()

def fix_id(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

def fix_ids(docs):
    return [fix_id(d) for d in docs]

def to_oid(id_str):
    try:
        return ObjectId(id_str)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail=f"Invalid id: {id_str}")

# ── HEALTH ──────────────────────────────────────────────
@app.get("/")
async def root():
    return {"status": "ok", "message": "Crime KB API running"}

# ── CASES ───────────────────────────────────────────────
@app.get("/cases")
async def list_cases(
    status: Optional[str] = None,
    crimeType: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50
):
    query = {}
    if status: query["status"] = status
    if crimeType: query["crimeType"] = crimeType
    if search: query["$or"] = [
        {"title": {"$regex": search, "$options": "i"}},
        {"caseNumber": {"$regex": search, "$options": "i"}},
        {"summary": {"$regex": search, "$options": "i"}},
    ]
    cursor = app.db.cases.find(query).sort("dateOpened", -1).skip(skip).limit(limit)
    cases = await cursor.to_list(length=limit)
    total = await app.db.cases.count_documents(query)
    return {"cases": fix_ids(cases), "total": total}

@app.get("/cases/stats")
async def case_stats():
    pipeline = [
        {"$group": {"_id": "$crimeType", "count": {"$sum": 1},
                    "open": {"$sum": {"$cond": [{"$eq": ["$status", "open"]}, 1, 0]}}}},
        {"$sort": {"count": -1}}
    ]
    by_type = await app.db.cases.aggregate(pipeline).to_list(length=20)
    total = await app.db.cases.count_documents({})
    open_count = await app.db.cases.count_documents({"status": "open"})
    closed_count = await app.db.cases.count_documents({"status": "closed"})
    cold_count = await app.db.cases.count_documents({"status": "cold"})
    return {
        "total": total, "open": open_count,
        "closed": closed_count, "cold": cold_count,
        "byType": by_type
    }

@app.get("/cases/{case_id}")
async def get_case(case_id: str):
    pipeline = [
        {"$match": {"_id": to_oid(case_id)}},
        {"$lookup": {"from": "locations", "localField": "locationId", "foreignField": "_id", "as": "location"}},
        {"$lookup": {"from": "investigators", "localField": "leadInvestigatorId", "foreignField": "_id", "as": "leadInvestigator"}},
        {"$lookup": {"from": "suspects", "localField": "suspectIds", "foreignField": "_id", "as": "suspects"}},
        {"$lookup": {"from": "victims", "localField": "victimIds", "foreignField": "_id", "as": "victims"}},
        {"$lookup": {"from": "evidence", "localField": "evidenceIds", "foreignField": "_id", "as": "evidence"}},
        {"$unwind": {"path": "$location", "preserveNullAndEmptyArrays": True}},
        {"$unwind": {"path": "$leadInvestigator", "preserveNullAndEmptyArrays": True}},
    ]
    result = await app.db.cases.aggregate(pipeline).to_list(length=1)
    if not result:
        raise HTTPException(status_code=404, detail="Case not found")
    case = result[0]
    # Stringify all ObjectIds
    case["_id"] = str(case["_id"])
    for key in ["suspects", "victims", "evidence"]:
        for item in case.get(key, []):
            item["_id"] = str(item["_id"])
    if case.get("location"): case["location"]["_id"] = str(case["location"]["_id"])
    if case.get("leadInvestigator"): case["leadInvestigator"]["_id"] = str(case["leadInvestigator"]["_id"])
    return case

@app.post("/cases", status_code=201)
async def create_case(case: dict):
    result = await app.db.cases.insert_one(case)
    return {"id": str(result.inserted_id)}

@app.patch("/cases/{case_id}")
async def update_case(case_id: str, updates: dict):
    result = await app.db.cases.update_one({"_id": to_oid(case_id)}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"updated": True}

@app.delete("/cases/{case_id}")
async def delete_case(case_id: str):
    result = await app.db.cases.delete_one({"_id": to_oid(case_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"deleted": True}

# ── SUSPECTS ────────────────────────────────────────────
@app.get("/suspects")
async def list_suspects(caseId: Optional[str] = None):
    query = {}
    if caseId: query["caseId"] = to_oid(caseId)
    docs = await app.db.suspects.find(query).to_list(length=100)
    return fix_ids(docs)

@app.post("/suspects", status_code=201)
async def create_suspect(suspect: dict):
    if "caseId" in suspect: suspect["caseId"] = to_oid(suspect["caseId"])
    result = await app.db.suspects.insert_one(suspect)
    return {"id": str(result.inserted_id)}

# ── VICTIMS ─────────────────────────────────────────────
@app.get("/victims")
async def list_victims(caseId: Optional[str] = None):
    query = {}
    if caseId: query["caseId"] = to_oid(caseId)
    docs = await app.db.victims.find(query).to_list(length=100)
    return fix_ids(docs)

@app.post("/victims", status_code=201)
async def create_victim(victim: dict):
    if "caseId" in victim: victim["caseId"] = to_oid(victim["caseId"])
    result = await app.db.victims.insert_one(victim)
    return {"id": str(result.inserted_id)}

# ── EVIDENCE ────────────────────────────────────────────
@app.get("/evidence")
async def list_evidence(caseId: Optional[str] = None, type: Optional[str] = None):
    query = {}
    if caseId: query["caseId"] = to_oid(caseId)
    if type: query["type"] = type
    docs = await app.db.evidence.find(query).to_list(length=100)
    return fix_ids(docs)

@app.post("/evidence", status_code=201)
async def create_evidence(evidence: dict):
    if "caseId" in evidence: evidence["caseId"] = to_oid(evidence["caseId"])
    result = await app.db.evidence.insert_one(evidence)
    return {"id": str(result.inserted_id)}

# ── LOCATIONS ────────────────────────────────────────────
@app.get("/locations")
async def list_locations():
    docs = await app.db.locations.find().to_list(length=100)
    return fix_ids(docs)

@app.post("/locations", status_code=201)
async def create_location(location: dict):
    result = await app.db.locations.insert_one(location)
    return {"id": str(result.inserted_id)}

# ── INVESTIGATORS ───────────────────────────────────────
@app.get("/investigators")
async def list_investigators():
    docs = await app.db.investigators.find().to_list(length=100)
    return fix_ids(docs)

@app.post("/investigators", status_code=201)
async def create_investigator(inv: dict):
    result = await app.db.investigators.insert_one(inv)
    return {"id": str(result.inserted_id)}
