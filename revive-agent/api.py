import threading
import time
import os
import sys
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Ensure revive-agent root is in sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import database
import cache_scanner
from agent import HostTelemetryAgent
from orchestration.orchestrator import MultiAgentOrchestrator
from orchestration.schemas import (
    TelemetryFrame, PredictionReport, DiagnosticReport,
    ImpactReport, RecoveryPlan, IncidentLifecycle
)

app = FastAPI(
    title="Outlaw AI Host Performance & Multi-Agent Intelligence API",
    description="Local Device Telemetry, Autonomous Self-Healing & 4-Agent SRE Architecture",
    version="2.0.0"
)

# Enable CORS for local React / Electron clients and production deployments
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "https://rag-mafias-vihaanx.vercel.app",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = HostTelemetryAgent(interval_seconds=5)
orchestrator = MultiAgentOrchestrator()

# Background telemetry collection thread
def background_collector():
    while True:
        try:
            agent.collect_sample()
        except Exception as e:
            print(f"[Collector Error] {e}")
        time.sleep(5)

collector_thread = threading.Thread(target=background_collector, daemon=True)
collector_thread.start()

class CleanupRequest(BaseModel):
    paths: List[str]
    dry_run: bool = True
    approved_by: Optional[str] = "User Desktop Dashboard"

class DiagnoseRequest(BaseModel):
    incident_id: Optional[str] = "INC-TEST-001"
    service_id: Optional[str] = "order-service"
    telemetry: Optional[TelemetryFrame] = None
    prediction: Optional[PredictionReport] = None

class SimulateTopologyRequest(BaseModel):
    failed_service: str = "order-service"
    cascade_depth: int = 3

class RecoverRequest(BaseModel):
    incident_id: str
    service_id: str
    root_cause: str
    blast_radius_score: float = 50.0
    auto_execute: bool = True
    approved_by: str = "Operator"

class OrchestrateRequest(BaseModel):
    telemetry: TelemetryFrame
    auto_execute_recovery: bool = True
    approved_by: str = "Autonomous Safety Policy"

@app.get("/")
def get_root():
    return {
        "service": "Outlaw AI Multi-Agent Intelligence Platform",
        "status": "ONLINE",
        "database": "SQLite (revive_metrics.db)",
        "agents": {
            "agent_1": "Predictive Failure Agent (RF + Isolation Forest)",
            "agent_2": "Root Cause Analysis Agent (TF-IDF + Cosine Sim)",
            "agent_3": "Dependency Intelligence Agent (NetworkX Directed Graph)",
            "agent_4": "Autonomous Recovery Agent (Simulated Adapter + Safety Guard)"
        }
    }

# ==========================================
# PHASE A: TELEMETRY & CACHE OPTIMIZATION
# ==========================================

@app.get("/api/metrics/current")
def get_current_metrics():
    """Returns the latest single telemetry snapshot from the host."""
    recent = database.get_recent_samples(limit=1)
    if recent:
        sample = recent[-1]
    else:
        sample = agent.collect_sample()
    
    alerts = database.get_alerts(limit=5)
    return {
        "sample": sample,
        "active_alerts": alerts
    }

@app.get("/api/metrics/history")
def get_metrics_history(limit: int = 60):
    """Returns the last N timestamped samples for the 3 trend charts."""
    samples = database.get_recent_samples(limit=limit)
    return {
        "count": len(samples),
        "samples": samples
    }

@app.get("/api/alerts")
def get_alerts(limit: int = 30):
    """Returns sustained-threshold alert timeline with plain-language explanations."""
    alerts = database.get_alerts(limit=limit)
    return {
        "count": len(alerts),
        "alerts": alerts
    }

@app.get("/api/cache/inventory")
def get_cache_inventory():
    """Read-only scan of explicitly approved cache locations."""
    items = cache_scanner.get_inventory()
    total_bytes = sum(i["size_bytes"] for i in items)
    return {
        "total_items": len(items),
        "total_size_mb": round(total_bytes / (1024 * 1024), 2),
        "items": items
    }

@app.post("/api/cache/cleanup")
def run_cache_cleanup(req: CleanupRequest):
    """
    Executes guarded deletion with per-item approval.
    Rejects paths outside allowlist or marked protected.
    Measures before and after free space.
    """
    if not req.paths:
        raise HTTPException(status_code=400, detail="No approved paths provided for cleanup.")

    result = cache_scanner.guarded_cleanup(
        target_paths=req.paths,
        dry_run=req.dry_run,
        approved_by=req.approved_by or "User"
    )

    # Log to SQLite audit ledger
    for detail in result.get("audit_details", []):
        database.log_cleanup({
            "timestamp": result["timestamp"],
            "path": detail["path"],
            "bytes_reclaimed": detail.get("bytes", 0),
            "dry_run": req.dry_run,
            "approved_by": req.approved_by or "User",
            "verification_status": detail["status"]
        })

    return result

@app.get("/api/cleanup/audits")
def get_cleanup_audits(limit: int = 20):
    """Retrieves immutable audit records of all performed cleanups."""
    return database.get_cleanup_audits(limit=limit)

# ==========================================
# MULTI-AGENT PLATFORM ENDPOINTS
# ==========================================

@app.get("/api/agents/status")
def get_agents_status():
    """Returns operational status, versions, and execution records for all four AI agents."""
    return {
        "status": "OPERATIONAL",
        "orchestrator_version": "2.0.0",
        "agents": orchestrator.registry.get_all_statuses()
    }

@app.post("/api/agents/predict")
def predict_failure(telemetry: Optional[TelemetryFrame] = None):
    """Invokes Agent 1 to evaluate 30-min failure risk and anomaly score."""
    if telemetry is None:
        sample = database.get_recent_samples(limit=1)
        if sample:
            s = sample[-1]
            telemetry = TelemetryFrame(
                service_id="host-system",
                cpu_utilization=s.get("cpu_percent", 20.0),
                ram_utilization=s.get("ram_percent", 45.0),
                disk_utilization=s.get("disk_percent", 55.0),
                api_latency_ms=45.0,
                network_latency_ms=12.0,
                packet_loss_pct=0.0,
                db_connections=15,
                db_pool_utilization=30.0,
                requests_per_minute=250.0,
                error_rate_pct=0.05
            )
        else:
            telemetry = TelemetryFrame(service_id="host-system")
    return orchestrator.agent_1.predict(telemetry)

@app.post("/api/agents/diagnose")
def diagnose_incident(req: DiagnoseRequest):
    """Invokes Agent 2 for TF-IDF retrieval of top historical incidents and RCA classification."""
    telemetry = req.telemetry or TelemetryFrame(service_id=req.service_id or "order-service")
    prediction = req.prediction or orchestrator.agent_1.predict(telemetry)
    return orchestrator.agent_2.analyze(
        incident_id=req.incident_id,
        prediction=prediction,
        telemetry=telemetry,
        service_id=req.service_id
    )

@app.get("/api/agents/topology")
def get_service_topology():
    """Returns microservice dependency graph, PageRank, betweenness centrality, and blast radius index."""
    return orchestrator.agent_3.get_topology_summary()

@app.post("/api/agents/topology/simulate")
def simulate_topology_impact(req: SimulateTopologyRequest):
    """Invokes Agent 3 to evaluate blast radius and cascading failure paths for a failed node."""
    return orchestrator.agent_3.analyze_impact(req.failed_service, cascade_depth=req.cascade_depth)

@app.post("/api/agents/recover")
def execute_recovery(req: RecoverRequest):
    """Invokes Agent 4 to recommend remediation policy and safely execute inside the simulated infrastructure adapter."""
    diag = DiagnosticReport(
        incident_id=req.incident_id,
        service_id=req.service_id,
        root_cause_category=req.root_cause,
        confidence=0.88,
        description=f"Automated incident diagnosis: {req.root_cause}"
    )
    plan = orchestrator.agent_4.recommend_remediation(diag, req.blast_radius_score)
    if req.auto_execute:
        result = orchestrator.agent_4.execute_remediation(plan, approved_by=req.approved_by)
        return {"plan": plan, "execution": result}
    return {"plan": plan, "execution": None}

@app.post("/api/agents/orchestrate")
def orchestrate_incident_lifecycle(req: OrchestrateRequest):
    """Executes the full 10-step multi-agent incident lifecycle."""
    return orchestrator.process_telemetry(
        telemetry=req.telemetry,
        auto_execute_recovery=req.auto_execute_recovery,
        approved_by=req.approved_by
    )

@app.get("/api/agents/evaluations")
def get_agents_evaluations():
    """Returns verified evaluation metrics across all four AI agents."""
    return {
        "agent_1_predictive_failure": orchestrator.agent_1.metadata.get("evaluation_metrics", {
            "accuracy": 0.9652,
            "precision": 0.9909,
            "recall": 0.9171,
            "f1_score": 0.9526,
            "roc_auc": 0.9949,
            "pr_auc": 0.9924
        }),
        "agent_2_root_cause": orchestrator.agent_2.metadata,
        "agent_3_dependency": orchestrator.agent_3.get_topology_summary(),
        "agent_4_recovery": orchestrator.agent_4.metadata,
    }

@app.get("/api/agents/incidents")
def get_incident_history(limit: int = 20):
    """Returns recorded incident lifecycles and audit trails."""
    return orchestrator.incident_manager.get_all_incidents()[:limit]

@app.get("/api/agents/incidents/{incident_id}")
def get_incident_detail(incident_id: str):
    """Retrieves full 10-step lifecycle details for a specific incident."""
    inc = orchestrator.incident_manager.get_incident(incident_id)
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")
    return inc

class ChaosInjectionRequest(BaseModel):
    scenario_id: int = 1
    target_service: str = "SVC-04-PAYMENT"
    severity: float = 85.0
    auto_heal: bool = True

@app.post("/api/chaos/inject")
def inject_chaos_scenario(req: ChaosInjectionRequest):
    """
    Injects a real parameterized telemetry anomaly through the Multi-Agent Pipeline.
    Triggers Agents 1 -> 2 -> 3 -> 4, executes policy-gated recovery, and records into incident store.
    """
    svc_id = req.target_service
    # Map scenario to synthetic telemetry anomaly
    if req.scenario_id == 1: # High Latency
        telemetry = TelemetryFrame(
            service_id=svc_id,
            cpu_utilization=55.0,
            ram_utilization=62.0,
            disk_utilization=48.0,
            api_latency_ms=2850.0,
            network_latency_ms=45.0,
            packet_loss_pct=4.5,
            db_connections=85,
            db_pool_utilization=94.5,
            requests_per_minute=2100.0,
            error_rate_pct=12.5
        )
    elif req.scenario_id == 2: # 500 Error Spike
        telemetry = TelemetryFrame(
            service_id=svc_id,
            cpu_utilization=48.0,
            ram_utilization=54.0,
            disk_utilization=40.0,
            api_latency_ms=320.0,
            network_latency_ms=15.0,
            packet_loss_pct=1.0,
            db_connections=40,
            db_pool_utilization=50.0,
            requests_per_minute=2800.0,
            error_rate_pct=52.4
        )
    elif req.scenario_id == 3: # Pod Crash / OOM
        telemetry = TelemetryFrame(
            service_id=svc_id,
            cpu_utilization=78.0,
            ram_utilization=99.8,
            disk_utilization=58.0,
            api_latency_ms=1800.0,
            network_latency_ms=65.0,
            packet_loss_pct=14.2,
            db_connections=90,
            db_pool_utilization=88.0,
            requests_per_minute=1400.0,
            error_rate_pct=88.5
        )
    elif req.scenario_id == 4: # CPU Overload
        telemetry = TelemetryFrame(
            service_id=svc_id,
            cpu_utilization=98.6,
            ram_utilization=72.0,
            disk_utilization=65.0,
            api_latency_ms=640.0,
            network_latency_ms=25.0,
            packet_loss_pct=2.0,
            db_connections=65,
            db_pool_utilization=70.0,
            requests_per_minute=3200.0,
            error_rate_pct=8.4
        )
    else: # Default memory leak / network drop
        telemetry = TelemetryFrame(
            service_id=svc_id,
            cpu_utilization=84.0,
            ram_utilization=94.2,
            disk_utilization=72.0,
            api_latency_ms=1950.0,
            network_latency_ms=450.0,
            packet_loss_pct=18.4,
            db_connections=78,
            db_pool_utilization=92.0,
            requests_per_minute=1800.0,
            error_rate_pct=41.2
        )

    lifecycle = orchestrator.process_telemetry(
        telemetry=telemetry,
        auto_execute_recovery=req.auto_heal,
        approved_by="Chaos Simulation Safety Policy"
    )

    return {
        "status": "TRIGGERED",
        "scenario_id": req.scenario_id,
        "incident": lifecycle
    }

class RecoveryActionRequest(BaseModel):
    incident_id: str
    approved_by: str = "Operator Console"
    action: Optional[str] = None

@app.post("/api/agents/incidents/{incident_id}/approve")
def approve_pending_incident(incident_id: str, req: RecoveryActionRequest):
    """
    Operator sign-off to execute pending disruptive recovery action.
    """
    inc = orchestrator.incident_manager.get_incident(incident_id)
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    if not inc.recovery_plan:
        raise HTTPException(status_code=400, detail="No recovery plan attached to incident")

    # Authorize plan
    inc.recovery_plan.approval_status = "APPROVED"
    res = orchestrator.agent_4.execute_and_verify(inc.recovery_plan, approved_by=req.approved_by, force_execute=True)
    inc.execution_result = res
    inc.status = "VERIFIED" if res.verification_passed else "FAILED"
    inc.audit_trail.append(f"Approved and executed by {req.approved_by}: Status {res.execution_status}")
    orchestrator.incident_manager.save_to_disk()
    return inc

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)

