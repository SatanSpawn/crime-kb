from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import cases, suspects, victims, evidence, locations, investigators
from app.database import connect_db, disconnect_db

app = FastAPI(title="Crime KB API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_event_handler("startup", connect_db)
app.add_event_handler("shutdown", disconnect_db)

app.include_router(cases.router, prefix="/api/cases", tags=["cases"])
app.include_router(suspects.router, prefix="/api/suspects", tags=["suspects"])
app.include_router(victims.router, prefix="/api/victims", tags=["victims"])
app.include_router(evidence.router, prefix="/api/evidence", tags=["evidence"])
app.include_router(locations.router, prefix="/api/locations", tags=["locations"])
app.include_router(investigators.router, prefix="/api/investigators", tags=["investigators"])

@app.get("/")
async def root():
    return {"message": "Crime KB API is running"}

@app.get("/api/stats")
async def get_stats():
    from app.database import db
    cases_total = await db.cases.count_documents({})
    cases_open = await db.cases.count_documents({"status": "open"})
    cases_closed = await db.cases.count_documents({"status": "closed"})
    suspects_total = await db.suspects.count_documents({})
    evidence_total = await db.evidence.count_documents({})
    investigators_total = await db.investigators.count_documents({})

    pipeline = [{"$group": {"_id": "$crimeType", "count": {"$sum": 1}}}]
    crime_types_cursor = db.cases.aggregate(pipeline)
    crime_types = {doc["_id"]: doc["count"] async for doc in crime_types_cursor}

    return {
        "cases": {"total": cases_total, "open": cases_open, "closed": cases_closed},
        "suspects": suspects_total,
        "evidence": evidence_total,
        "investigators": investigators_total,
        "crimeTypes": crime_types,
    }
