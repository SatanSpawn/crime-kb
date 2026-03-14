# models.py — placeholder, we use plain dicts with motor for flexibility
from bson import ObjectId

class PyObjectId(ObjectId):
    pass

class Case: pass
class CaseCreate: pass
class CaseUpdate: pass
class Suspect: pass
class SuspectCreate: pass
class Victim: pass
class VictimCreate: pass
class Evidence: pass
class EvidenceCreate: pass
class Location: pass
class LocationCreate: pass
class Investigator: pass
class InvestigatorCreate: pass
