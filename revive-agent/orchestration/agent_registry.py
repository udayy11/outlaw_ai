"""
Agent Registry & Lifecycle Manager for Outlaw AI Multi-Agent Platform.
Tracks health, execution metrics, model status, and versions of all four agents.
"""

from typing import Dict, Any, List
from datetime import datetime

class AgentRegistry:
    def __init__(self):
        self.agents_meta = {
            "agent_1": {
                "id": "agent-1-predictive-failure",
                "name": "Predictive Failure Agent",
                "version": "2.4.0",
                "role": "Failure Prediction & Unsupervised Anomaly Detection",
                "models": ["RandomForestClassifier", "IsolationForest"],
                "status": "READY",
                "last_active": datetime.utcnow().isoformat(),
                "executions_count": 0,
            },
            "agent_2": {
                "id": "agent-2-root-cause",
                "name": "Root Cause Analysis Agent",
                "version": "2.4.0",
                "role": "Evidence-Based Diagnostic Investigation & Historical Retrieval",
                "models": ["TfidfVectorizer", "CosineSimilarity", "RandomForestClassifier"],
                "status": "READY",
                "last_active": datetime.utcnow().isoformat(),
                "executions_count": 0,
            },
            "agent_3": {
                "id": "agent-3-dependency-intelligence",
                "name": "Dependency Intelligence Agent",
                "version": "2.4.0",
                "role": "Topology Mapping, Cascading Path & Blast Radius Analysis",
                "models": ["NetworkX DirectedGraph", "PageRank", "Centrality"],
                "status": "READY",
                "last_active": datetime.utcnow().isoformat(),
                "executions_count": 0,
            },
            "agent_4": {
                "id": "agent-4-autonomous-recovery",
                "name": "Autonomous Recovery Agent",
                "version": "2.4.0",
                "role": "Policy Enforcement, Guarded Remediation & Health Verification",
                "models": ["RuleEngine", "RandomForestClassifier", "SimulationAdapter"],
                "status": "READY",
                "last_active": datetime.utcnow().isoformat(),
                "executions_count": 0,
            },
        }

    def get_agent_status(self, key: str) -> Dict[str, Any]:
        return self.agents_meta.get(key, {})

    def get_all_statuses(self) -> List[Dict[str, Any]]:
        return list(self.agents_meta.values())

    def record_execution(self, key: str):
        if key in self.agents_meta:
            self.agents_meta[key]["executions_count"] += 1
            self.agents_meta[key]["last_active"] = datetime.utcnow().isoformat()

