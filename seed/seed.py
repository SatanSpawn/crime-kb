"""
seed.py — Populates the crime_kb MongoDB database with sample data.
Usage: python seed.py
"""
from pymongo import MongoClient
from datetime import datetime
from bson import ObjectId
import os
from dotenv import load_dotenv
load_dotenv()

MONGO_URL = "mongodb+srv://st0704_db_user:xZIX4hU1NnGzn28V@cluster0.ouglk3p.mongodb.net/?appName=Cluster0"
client = MongoClient(MONGO_URL)
db = client["crime_kb"]

for col in ["cases","suspects","victims","evidence","locations","investigators"]:
    db[col].drop()
print("Cleared collections")

# IDs
INV1 = ObjectId("aaa000000000000000000001")
INV2 = ObjectId("aaa000000000000000000002")
INV3 = ObjectId("aaa000000000000000000003")
LOC1 = ObjectId("bbb000000000000000000001")
LOC2 = ObjectId("bbb000000000000000000002")
LOC3 = ObjectId("bbb000000000000000000003")
LOC4 = ObjectId("bbb000000000000000000004")
SUS1 = ObjectId("ccc000000000000000000001")
SUS2 = ObjectId("ccc000000000000000000002")
SUS3 = ObjectId("ccc000000000000000000003")
SUS4 = ObjectId("ccc000000000000000000004")
SUS5 = ObjectId("ccc000000000000000000005")
CASE1= ObjectId("ddd000000000000000000001")
CASE2= ObjectId("ddd000000000000000000002")
CASE3= ObjectId("ddd000000000000000000003")
CASE4= ObjectId("ddd000000000000000000004")
CASE5= ObjectId("ddd000000000000000000005")
VIC1 = ObjectId("eee000000000000000000001")
VIC2 = ObjectId("eee000000000000000000002")
VIC3 = ObjectId("eee000000000000000000003")
VIC4 = ObjectId("eee000000000000000000004")
EV1  = ObjectId("fff000000000000000000001")
EV2  = ObjectId("fff000000000000000000002")
EV3  = ObjectId("fff000000000000000000003")
EV4  = ObjectId("fff000000000000000000004")
EV5  = ObjectId("fff000000000000000000005")

db.investigators.insert_many([
    {"_id":INV1,"badgeNumber":"DET-4821","name":"Detective Maria Rivera","rank":"detective","department":"Robbery","contact":{"email":"m.rivera@pd.gov","phone":"555-0100","precinct":"7th District"},"activeStatus":True,"joinedDate":datetime(2015,9,1),"assignedCaseIds":[CASE1,CASE3,CASE5]},
    {"_id":INV2,"badgeNumber":"DET-3301","name":"Detective James Okafor","rank":"detective","department":"Homicide","contact":{"email":"j.okafor@pd.gov","phone":"555-0101","precinct":"3rd District"},"activeStatus":True,"joinedDate":datetime(2011,3,15),"assignedCaseIds":[CASE2,CASE4]},
    {"_id":INV3,"badgeNumber":"FOR-1102","name":"Dr. Priya Nair","rank":"forensics","department":"Forensic Science","contact":{"email":"p.nair@pd.gov","phone":"555-0102","precinct":"HQ Lab"},"activeStatus":True,"joinedDate":datetime(2018,6,1),"assignedCaseIds":[]},
])
db.locations.insert_many([
    {"_id":LOC1,"name":"First National Bank — Main St Branch","type":"crime_scene","address":{"street":"220 Main St","city":"Springfield","state":"IL","zip":"62701"},"coordinates":{"type":"Point","coordinates":[-89.6501,39.7817]},"processedAt":datetime(2024,3,15,14,0),"caseIds":[CASE1],"notes":"CCTV footage from 3 cameras."},
    {"_id":LOC2,"name":"Riverside Park — East Trail","type":"crime_scene","address":{"street":"Riverside Dr","city":"Springfield","state":"IL","zip":"62702"},"coordinates":{"type":"Point","coordinates":[-89.6620,39.7900]},"processedAt":datetime(2024,1,8,9,30),"caseIds":[CASE2,CASE5],"notes":"Remote area. Partial footprint cast taken."},
    {"_id":LOC3,"name":"404 Elmwood Ave — Apt 3B","type":"residence","address":{"street":"404 Elmwood Ave","city":"Springfield","state":"IL","zip":"62703"},"coordinates":{"type":"Point","coordinates":[-89.6450,39.7750]},"processedAt":datetime(2023,11,22,16,0),"caseIds":[CASE3],"notes":"Entry forced via back window."},
    {"_id":LOC4,"name":"Tech Park Office Complex — Building C","type":"crime_scene","address":{"street":"1 Innovation Blvd","city":"Springfield","state":"IL","zip":"62704"},"coordinates":{"type":"Point","coordinates":[-89.6700,39.8000]},"processedAt":datetime(2024,5,3,10,0),"caseIds":[CASE4],"notes":"Server room accessed. Digital forensics dispatched."},
])
db.suspects.insert_many([
    {"_id":SUS1,"caseId":CASE1,"name":"Marcus Webb","alias":["Maverick","M-Dub"],"dob":datetime(1989,7,22),"nationality":"American","physicalDesc":{"height":"6'1\"","weight":185,"eyeColor":"brown","hair":"black","tattoos":["eagle on right forearm"]},"status":"arrested","priorConvictions":[{"crime":"grand theft auto","year":2017,"sentence":"3 years"}],"knownAssociates":[SUS2],"notes":"Identified via AFIS fingerprint match on vault door."},
    {"_id":SUS2,"caseId":CASE1,"name":"Tony Russo","alias":["Fingers","The Locksmith"],"dob":datetime(1985,2,14),"nationality":"American","physicalDesc":{"height":"5'9\"","weight":160,"eyeColor":"green","hair":"brown","tattoos":[]},"status":"suspect","priorConvictions":[{"crime":"breaking and entering","year":2014,"sentence":"18 months"}],"knownAssociates":[SUS1],"notes":"Known associate of Webb. At large."},
    {"_id":SUS3,"caseId":CASE2,"name":"Unknown","alias":["The Shadow"],"dob":None,"nationality":"Unknown","physicalDesc":{"height":"5'11\"","weight":170,"eyeColor":"unknown","hair":"dark"},"status":"suspect","priorConvictions":[],"knownAssociates":[],"notes":"Partial DNA, no CODIS match yet."},
    {"_id":SUS4,"caseId":CASE3,"name":"Kevin Halstead","alias":["Kev"],"dob":datetime(1993,11,5),"nationality":"American","physicalDesc":{"height":"5'8\"","weight":155,"eyeColor":"blue","hair":"blonde"},"status":"arrested","priorConvictions":[],"knownAssociates":[],"notes":"Former tenant. Motive: revenge after eviction."},
    {"_id":SUS5,"caseId":CASE4,"name":"Diana Lau","alias":["Ghost Coder"],"dob":datetime(1991,8,30),"nationality":"American","physicalDesc":{"height":"5'5\"","weight":130,"eyeColor":"brown","hair":"black"},"status":"suspect","priorConvictions":[{"crime":"wire fraud","year":2020,"sentence":"2 years probation"}],"knownAssociates":[],"notes":"Former employee. Accessed via cloned badge."},
])
db.victims.insert_many([
    {"_id":VIC1,"caseId":CASE1,"name":"Sarah Chen","dob":datetime(1991,4,10),"contactInfo":{"phone":"555-0192","email":"s.chen@email.com","address":"14 Maple St"},"injuryLevel":"minor","statement":"Two masked men entered. One had a gun. Ordered everyone to the floor.","statementDate":datetime(2024,3,15),"relatedSuspectIds":[SUS1]},
    {"_id":VIC2,"caseId":CASE1,"name":"Robert Huang","dob":datetime(1968,9,3),"contactInfo":{"phone":"555-0193","email":"r.huang@fnb.com","address":"Bank Manager"},"injuryLevel":"none","statement":"Forced to open vault at gunpoint. Approximately $84,000 taken. Fled in grey van.","statementDate":datetime(2024,3,15),"relatedSuspectIds":[SUS1,SUS2]},
    {"_id":VIC3,"caseId":CASE2,"name":"Angela Torres","dob":datetime(1975,6,22),"contactInfo":{"phone":"555-0200","email":"a.torres@email.com","address":"78 Oak Ave"},"injuryLevel":"serious","statement":"I was jogging when grabbed from behind. Don't remember much after that.","statementDate":datetime(2024,1,9),"relatedSuspectIds":[SUS3]},
    {"_id":VIC4,"caseId":CASE3,"name":"Patricia Owens","dob":datetime(1952,3,17),"contactInfo":{"phone":"555-0210","email":None,"address":"404 Elmwood Ave Apt 3B"},"injuryLevel":"none","statement":"Came home to find apartment ransacked. Jewelry, laptop, and $1200 cash missing.","statementDate":datetime(2023,11,22),"relatedSuspectIds":[SUS4]},
])
db.evidence.insert_many([
    {"_id":EV1,"caseId":CASE1,"evidenceNumber":"EV-2024-0042-001","type":"weapon","description":"9mm handgun, serial number filed off, found in alley behind bank","collectedAt":datetime(2024,3,15,11,30),"collectedBy":INV1,"locationId":LOC1,"chainOfCustody":[{"handler":"Det. Rivera","date":datetime(2024,3,15),"action":"collected"},{"handler":"Forensics Lab","date":datetime(2024,3,16),"action":"analyzed"}],"fileUrls":[],"tags":["firearm","unregistered","9mm"]},
    {"_id":EV2,"caseId":CASE1,"evidenceNumber":"EV-2024-0042-002","type":"digital","description":"CCTV footage from lobby cameras — 3 video files 10:30-11:00 AM","collectedAt":datetime(2024,3,15,15,0),"collectedBy":INV1,"locationId":LOC1,"chainOfCustody":[{"handler":"Det. Rivera","date":datetime(2024,3,15),"action":"extracted"}],"fileUrls":["/evidence/cctv_lobby.mp4"],"tags":["cctv","digital","video"]},
    {"_id":EV3,"caseId":CASE1,"evidenceNumber":"EV-2024-0042-003","type":"forensic","description":"Partial fingerprint from vault door handle — AFIS matched to Marcus Webb","collectedAt":datetime(2024,3,15,14,30),"collectedBy":INV3,"locationId":LOC1,"chainOfCustody":[{"handler":"Dr. Nair","date":datetime(2024,3,15),"action":"collected"},{"handler":"AFIS","date":datetime(2024,3,17),"action":"matched — Marcus Webb"}],"fileUrls":[],"tags":["fingerprint","AFIS-matched"]},
    {"_id":EV4,"caseId":CASE2,"evidenceNumber":"EV-2024-0005-001","type":"forensic","description":"DNA from victim's jacket — partial male profile, no CODIS match","collectedAt":datetime(2024,1,8,10,0),"collectedBy":INV3,"locationId":LOC2,"chainOfCustody":[{"handler":"Dr. Nair","date":datetime(2024,1,8),"action":"collected"},{"handler":"State Lab","date":datetime(2024,1,12),"action":"profiled — no CODIS match"}],"fileUrls":[],"tags":["DNA","forensic","no-match"]},
    {"_id":EV5,"caseId":CASE4,"evidenceNumber":"EV-2024-0091-001","type":"digital","description":"Server logs showing unauthorized login via cloned badge at 2:14 AM","collectedAt":datetime(2024,5,3,11,0),"collectedBy":INV2,"locationId":LOC4,"chainOfCustody":[{"handler":"Det. Okafor","date":datetime(2024,5,3),"action":"extracted"},{"handler":"Cyber Unit","date":datetime(2024,5,5),"action":"analyzed"}],"fileUrls":["/evidence/server_logs.txt"],"tags":["digital","logs","intrusion"]},
])
db.cases.insert_many([
    {"_id":CASE1,"caseNumber":"CASE-2024-0042","title":"Downtown Bank Robbery","crimeType":"robbery","status":"closed","dateOpened":datetime(2024,3,15),"dateClosed":datetime(2024,4,2),"locationId":LOC1,"leadInvestigatorId":INV1,"suspectIds":[SUS1,SUS2],"victimIds":[VIC1,VIC2],"evidenceIds":[EV1,EV2,EV3],"summary":"Two masked suspects robbed First National Bank at 10:42 AM. ~$84,000 taken. Webb arrested April 2nd via AFIS fingerprint match. Russo at large.","tags":["armed","daytime","bank","vault"]},
    {"_id":CASE2,"caseNumber":"CASE-2024-0005","title":"Riverside Park Assault","crimeType":"assault","status":"open","dateOpened":datetime(2024,1,8),"dateClosed":None,"locationId":LOC2,"leadInvestigatorId":INV2,"suspectIds":[SUS3],"victimIds":[VIC3],"evidenceIds":[EV4],"summary":"Victim attacked while jogging at 7:15 AM. DNA recovered but no CODIS match. Suspect unidentified.","tags":["assault","outdoor","unidentified-suspect"]},
    {"_id":CASE3,"caseNumber":"CASE-2023-0198","title":"Elmwood Apartment Burglary","crimeType":"burglary","status":"closed","dateOpened":datetime(2023,11,22),"dateClosed":datetime(2023,12,10),"locationId":LOC3,"leadInvestigatorId":INV1,"suspectIds":[SUS4],"victimIds":[VIC4],"evidenceIds":[],"summary":"Apartment ransacked while victim at work. Former tenant Kevin Halstead arrested Dec 10th.","tags":["burglary","residential","former-tenant"]},
    {"_id":CASE4,"caseNumber":"CASE-2024-0091","title":"Tech Park Data Breach","crimeType":"cybercrime","status":"open","dateOpened":datetime(2024,5,3),"dateClosed":None,"locationId":LOC4,"leadInvestigatorId":INV2,"suspectIds":[SUS5],"victimIds":[],"evidenceIds":[EV5],"summary":"Unauthorized server access at 2:14 AM via cloned employee badge. Former employee Diana Lau primary suspect.","tags":["cybercrime","data-breach","badge-cloning"]},
    {"_id":CASE5,"caseNumber":"CASE-2022-0077","title":"Westside Carjacking Series","crimeType":"robbery","status":"cold","dateOpened":datetime(2022,6,1),"dateClosed":None,"locationId":LOC2,"leadInvestigatorId":INV1,"suspectIds":[],"victimIds":[],"evidenceIds":[],"summary":"Series of 5 carjackings over 3 weeks. No suspects identified. Case went cold after leads dried up.","tags":["carjacking","series","no-suspect"]},
])

print(f"Done! Cases:{db.cases.count_documents({})} Suspects:{db.suspects.count_documents({})} Victims:{db.victims.count_documents({})} Evidence:{db.evidence.count_documents({})} Locations:{db.locations.count_documents({})} Investigators:{db.investigators.count_documents({})}")
