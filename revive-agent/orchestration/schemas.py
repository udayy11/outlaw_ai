"""
Pydantic Standardized Schemas for Outlaw AI Multi-Agent Platform.
Provides rigorous type validation, ISO-8601 timestamps, versioned schemas,
and traceable execution IDs across all four agents.
"""

from typing import List, Dict, Any, Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime
import uuid

# -------------------------------------------------------------
# Base Telemetry Schema
# -------------------------------------------------------------
class TelemetryFrame(BaseModel):
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    service_id: str = "SVC-02-ORDER"
    cpu_utilization: float = Field(..., ge=0.0, le=100.0)
    ram_utilization: float = Field(..., ge=0.0, le=100.0)
    disk_utilization: float = Field(..., ge=0.0, le=100.0)
    api_latency_ms: float = Field(..., ge=0.0)
    network_latency_ms: float = Field(default=2.5, ge=0.0)
    packet_loss_pct: float = Field(default=0.0, ge=0.0, le=100.0)
    db_connections: int = Field(default=25, ge=0)
    db_pool_utilization: float = Field(default=35.0, ge=0.0, le=100.0)
    requests_per_minute: float = Field(default=1200.0, ge=0.0)
    error_rate_pct: float = Field(default=0.0, ge=0.0, le=100.0)

# -------------------------------------------------------------
# Agent 1: Predictive Failure Schemas
# -------------------------------------------------------------
RiskLevel = Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]

class PredictionReport(BaseModel):
    agent_id: str = "agent-1-predictive-failure"
    agent_version: str = "2.4.0"
    execution_id: str = Field(default_factory=lambda: f"EXEC-{uuid.uuid4().hex[:8]}")
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    service_id: str
    risk_level: RiskLevel
    risk_score: float = Field(..., ge=0.0, le=100.0, description="0-100 continuous risk score (not a probability)")
    is_anomaly: bool
    anomaly_score: float = Field(..., description="Isolation Forest decision function score")
    failure_imminent_30m: bool
    confidence: float = Field(..., ge=0.0, le=1.0)
    contributing_features: Dict[str, float]
    prediction_summary: str
    supported_horizon: str = "30-minute advance forecast window based on sustained telemetry trends"

# -------------------------------------------------------------
# Agent 2: Root Cause Analysis Schemas
# -------------------------------------------------------------
class HistoricalMatch(BaseModel):
    incident_id: str
    similarity_score: float = Field(..., ge=0.0, le=1.0)
    failure_category: str
    verified_root_cause: str
    recovery_outcome: str

class DiagnosticReport(BaseModel):
    agent_id: str = "agent-2-root-cause"
    agent_version: str = "2.4.0"
    execution_id: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    incident_id: str
    service_id: str
    probable_root_cause: str
    confidence_score: float = Field(..., ge=0.0, le=100.0)
    uncertainty_score: float = Field(..., ge=0.0, le=100.0)
    ranked_candidate_causes: List[Dict[str, Any]]
    historical_matches: List[HistoricalMatch]
    telemetry_evidence: List[str]
    contradictory_evidence: List[str]
    investigation_recommendations: List[str]

# -------------------------------------------------------------
# Agent 3: Dependency Intelligence Schemas
# -------------------------------------------------------------
class ImpactReport(BaseModel):
    agent_id: str = "agent-3-dependency-intelligence"
    agent_version: str = "2.4.0"
    execution_id: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    root_service_id: str
    blast_radius_index: float = Field(..., ge=0.0, le=100.0, description="Transparent 0-100 impact index")
    directly_affected_services: List[str]
    indirectly_affected_services: List[str]
    cascading_failure_paths: List[List[str]]
    has_circular_dependencies: bool
    service_centrality_ranks: Dict[str, float] = Field(default_factory=dict)
    proposed_recovery_ordering: List[str] = Field(default_factory=list)
    graph_metrics: Dict[str, Any] = Field(default_factory=dict)

# -------------------------------------------------------------
# Agent 4: Autonomous Recovery Schemas
# -------------------------------------------------------------
RecoveryActionType = Literal[
    "SCALE_REPLICAS",
    "RESTART_INSTANCE",
    "RECYCLE_STALE_CONNECTIONS",
    "ENABLE_CIRCUIT_BREAKER",
    "SWITCH_HEALTHY_ENDPOINT",
    "ROLLBACK_DEPLOYMENT",
    "PURGE_ALLOWLISTED_CACHE"
]

class RecoveryPlan(BaseModel):
    agent_id: str = "agent-4-autonomous-recovery"
    agent_version: str = "2.4.0"
    execution_id: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    incident_id: str
    target_service_id: str
    recommended_action: RecoveryActionType
    parameters: Dict[str, Any]
    is_disruptive: bool
    requires_human_approval: bool
    approval_status: Literal["PENDING", "APPROVED", "REJECTED", "AUTO_APPROVED"]
    is_reversible: bool
    safety_invariants_verified: List[str]
    allowlisted_policy_id: str

class RecoveryExecutionResult(BaseModel):
    execution_id: str
    incident_id: str
    action_taken: str
    approved_by: str
    execution_status: Literal["SUCCESS", "FAILED", "ROLLED_BACK", "SKIPPED"]
    duration_ms: float
    simulated: bool = True
    metrics_before: Dict[str, Any]
    metrics_after: Dict[str, Any]
    verification_passed: bool
    verification_evidence: List[str]
    rollback_applied: bool = False
    audit_hash: str

# -------------------------------------------------------------
# Orchestration Incident Lifecycle Schema
# -------------------------------------------------------------
class IncidentLifecycle(BaseModel):
    incident_id: str
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    status: Literal["DETECTED", "DIAGNOSED", "RECOVERY_PROPOSED", "RECOVERED", "VERIFIED", "FAILED"]
    telemetry: TelemetryFrame
    prediction: Optional[PredictionReport] = None
    diagnosis: Optional[DiagnosticReport] = None
    impact: Optional[ImpactReport] = None
    recovery_plan: Optional[RecoveryPlan] = None
    execution_result: Optional[RecoveryExecutionResult] = None
    audit_trail: List[str] = Field(default_factory=list)

