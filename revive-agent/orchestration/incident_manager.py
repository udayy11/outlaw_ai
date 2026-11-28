"""
Incident Manager for Outlaw AI Multi-Agent Platform.
Maintains state, audit trails, and non-repudiable logs of all active and resolved incidents.
"""

import json
import os
from typing import Dict, Any, List, Optional
from datetime import datetime
from orchestration.schemas import IncidentLifecycle

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INCIDENT_STORE_FILE = os.path.join(BASE_DIR, "data", "active_incidents.json")

class IncidentManager:
    def __init__(self):
        self.incidents: Dict[str, IncidentLifecycle] = {}
        self.load_from_disk()

    def create_incident(self, incident: IncidentLifecycle) -> IncidentLifecycle:
        self.incidents[incident.incident_id] = incident
        self.save_to_disk()
        return incident

    def update_incident(self, incident_id: str, **kwargs) -> Optional[IncidentLifecycle]:
        if incident_id not in self.incidents:
            return None
        inc = self.incidents[incident_id]
        for k, v in kwargs.items():
            if hasattr(inc, k):
                setattr(inc, k, v)
        inc.audit_trail.append(f"Updated {list(kwargs.keys())} at {datetime.utcnow().isoformat()}")
        self.save_to_disk()
        return inc

    def get_incident(self, incident_id: str) -> Optional[IncidentLifecycle]:
        return self.incidents.get(incident_id)

    def get_all_incidents(self, limit: int = 50) -> List[IncidentLifecycle]:
        return list(self.incidents.values())[-limit:]

    def save_to_disk(self):
        try:
            data = {k: v.model_dump() for k, v in self.incidents.items()}
            with open(INCIDENT_STORE_FILE, "w") as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            print(f"[IncidentManager] Warning: failed to persist incidents to disk: {e}")

    def load_from_disk(self):
        if os.path.exists(INCIDENT_STORE_FILE):
            try:
                with open(INCIDENT_STORE_FILE, "r") as f:
                    data = json.load(f)
                    for k, v in data.items():
                        self.incidents[k] = IncidentLifecycle(**v)
            except Exception as e:
                print(f"[IncidentManager] Warning: failed to read disk incidents: {e}")

