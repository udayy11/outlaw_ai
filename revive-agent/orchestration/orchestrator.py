"""
Central Multi-Agent Orchestration Engine for Outlaw AI Platform.
Coordinates Agents 1, 2, 3, and 4 in an end-to-end incident lifecycle.
"""

import uuid
from typing import Dict, Any, Optional
from datetime import datetime

from orchestration.schemas import (
    TelemetryFrame, PredictionReport, DiagnosticReport, ImpactReport,
    RecoveryPlan, RecoveryExecutionResult, IncidentLifecycle
)
from orchestration.agent_registry import AgentRegistry
from orchestration.incident_manager import IncidentManager
from agents.agent_1_predictive_failure import PredictiveFailureAgent
from agents.agent_2_root_cause import RootCauseAnalysisAgent
from agents.agent_3_dependency_intelligence import DependencyIntelligenceAgent
from agents.agent_4_autonomous_recovery import AutonomousRecoveryAgent

class MultiAgentOrchestrator:
    def __init__(self):
        self.registry = AgentRegistry()
        self.incident_manager = IncidentManager()
        self.agent_1 = PredictiveFailureAgent()
        self.agent_2 = RootCauseAnalysisAgent()
        self.agent_3 = DependencyIntelligenceAgent()
        self.agent_4 = AutonomousRecoveryAgent()
        print("[Orchestrator] Multi-Agent Central Orchestrator initialized.")

    def process_telemetry(
        self,
        telemetry: TelemetryFrame,
        auto_execute_recovery: bool = True,
        approved_by: str = "Autonomous Safety Policy"
    ) -> IncidentLifecycle:
        """
        Executes the full 10-step multi-agent incident lifecycle.
        """
        incident_id = f"INC-{uuid.uuid4().hex[:8].upper()}"
        audit_trail = [f"Step 1: Telemetry ingested for {telemetry.service_id} at {datetime.utcnow().isoformat()}"]
        
        # STEP 1 & 2: AGENT 1 - Predictive Failure & Anomaly Detection
        self.registry.record_execution("agent_1")
        prediction: PredictionReport = self.agent_1.predict(telemetry)
        audit_trail.append(
            f"Step 2: Agent 1 evaluated Risk: {prediction.risk_level} (Score: {prediction.risk_score}), Anomaly: {prediction.is_anomaly}"
        )
        
        # Check if an incident investigation is triggered (Risk >= MEDIUM or Anomaly detected)
        is_elevated = prediction.risk_level in ["MEDIUM", "HIGH", "CRITICAL"] or prediction.is_anomaly
        
        diagnosis: Optional[DiagnosticReport] = None
        impact: Optional[ImpactReport] = None
        recovery_plan: Optional[RecoveryPlan] = None
        execution_res: Optional[RecoveryExecutionResult] = None
        
        status = "DETECTED"
        
        if is_elevated:
            # STEP 3: AGENT 2 - Root Cause Investigation
            self.registry.record_execution("agent_2")
            diagnosis = self.agent_2.analyze(
                incident_id=incident_id,
                prediction=prediction,
                telemetry=telemetry,
                service_id=telemetry.service_id
            )
            audit_trail.append(
                f"Step 3: Agent 2 diagnosed root cause: '{diagnosis.probable_root_cause}' (Confidence: {diagnosis.confidence_score}%)"
            )
            status = "DIAGNOSED"
            
            # STEP 4: AGENT 3 - Dependency Intelligence & Cascading Impact
            self.registry.record_execution("agent_3")
            impact = self.agent_3.analyze(
                failing_service_id=telemetry.service_id,
                diagnosis=diagnosis,
                prediction=prediction
            )
            audit_trail.append(
                f"Step 4: Agent 3 evaluated Blast Radius: {impact.blast_radius_index}/100. Callers impacted: {len(impact.directly_affected_services)}"
            )
            
            # STEP 5: AGENT 4 - Autonomous Recovery Recommendation
            self.registry.record_execution("agent_4")
            recovery_plan = self.agent_4.recommend(
                incident_id=incident_id,
                target_service=telemetry.service_id,
                diagnosis=diagnosis,
                impact=impact,
                prediction=prediction
            )
            audit_trail.append(
                f"Step 5: Agent 4 recommended action: {recovery_plan.recommended_action} (Approval: {recovery_plan.approval_status})"
            )
            status = "RECOVERY_PROPOSED"
            
            # STEP 6, 7 & 8: RECOVERY EXECUTION & VERIFICATION
            if auto_execute_recovery:
                if not recovery_plan.requires_human_approval or recovery_plan.approval_status == "APPROVED":
                    execution_res = self.agent_4.execute_and_verify(
                        plan=recovery_plan,
                        approved_by=approved_by
                    )
                    audit_trail.append(
                        f"Step 7-8: Execution {execution_res.execution_status} in {execution_res.duration_ms}ms. Verification passed: {execution_res.verification_passed}"
                    )
                    status = "VERIFIED" if execution_res.verification_passed else "FAILED"
                else:
                    audit_trail.append("Step 6: Paused execution awaiting manual human-in-the-loop authorization.")
        else:
            audit_trail.append("System Nominal: Telemetry within established safety invariants. Zero escalation needed.")
            status = "VERIFIED"

        # STEP 9 & 10: REPORTING & HISTORY PERSISTENCE
        lifecycle = IncidentLifecycle(
            incident_id=incident_id,
            status=status,
            telemetry=telemetry,
            prediction=prediction,
            diagnosis=diagnosis,
            impact=impact,
            recovery_plan=recovery_plan,
            execution_result=execution_res,
            audit_trail=audit_trail,
        )
        
        self.incident_manager.create_incident(lifecycle)
        return lifecycle

