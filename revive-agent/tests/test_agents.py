"""
Outlaw AI Multi-Agent System Test Suite.
Validates all 4 agents, safety mechanisms, orchestrator lifecycle, and API contracts.
"""

import sys
import os
import unittest

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from orchestration.schemas import TelemetryFrame, PredictionReport, DiagnosticReport
from orchestration.orchestrator import MultiAgentOrchestrator
from agents.agent_1_predictive_failure import PredictiveFailureAgent
from agents.agent_2_root_cause import RootCauseAnalysisAgent
from agents.agent_3_dependency_intelligence import DependencyIntelligenceAgent
from agents.agent_4_autonomous_recovery import AutonomousRecoveryAgent

class TestReviveMultiAgentSystem(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.agent_1 = PredictiveFailureAgent()
        cls.agent_2 = RootCauseAnalysisAgent()
        cls.agent_3 = DependencyIntelligenceAgent()
        cls.agent_4 = AutonomousRecoveryAgent()
        cls.orchestrator = MultiAgentOrchestrator()

    def test_agent_1_nominal_and_anomaly(self):
        # Nominal sample
        nominal = TelemetryFrame(
            service_id="payment-service",
            cpu_utilization=15.0,
            ram_utilization=35.0,
            disk_utilization=40.0,
            api_latency_ms=25.0,
            network_latency_ms=5.0,
            packet_loss_pct=0.0,
            db_connections=10,
            db_pool_utilization=20.0,
            requests_per_minute=200.0,
            error_rate_pct=0.0
        )
        pred_nominal = self.agent_1.predict(nominal)
        self.assertIn(pred_nominal.risk_level, ["LOW", "MEDIUM"])
        self.assertLess(pred_nominal.risk_score, 60.0)

        # Severe degradation sample
        critical = TelemetryFrame(
            service_id="payment-service",
            cpu_utilization=96.0,
            ram_utilization=94.0,
            disk_utilization=88.0,
            api_latency_ms=3200.0,
            network_latency_ms=180.0,
            packet_loss_pct=15.0,
            db_connections=100,
            db_pool_utilization=98.0,
            requests_per_minute=2800.0,
            error_rate_pct=28.0
        )
        pred_critical = self.agent_1.predict(critical)
        self.assertIn(pred_critical.risk_level, ["HIGH", "CRITICAL"])
        self.assertGreater(pred_critical.risk_score, 60.0)
        self.assertTrue(pred_critical.is_anomaly)

    def test_agent_2_root_cause_retrieval(self):
        telemetry = TelemetryFrame(
            service_id="order-service",
            cpu_utilization=92.0,
            ram_utilization=88.0,
            disk_utilization=50.0,
            api_latency_ms=2100.0,
            network_latency_ms=50.0,
            packet_loss_pct=5.0,
            db_connections=85,
            db_pool_utilization=92.0,
            requests_per_minute=1800.0,
            error_rate_pct=14.0
        )
        pred = self.agent_1.predict(telemetry)
        diag = self.agent_2.analyze("INC-TEST-001", pred, telemetry, "order-service")
        
        self.assertIsNotNone(diag.probable_root_cause)
        self.assertGreater(diag.confidence_score, 0.0)
        self.assertGreaterEqual(len(diag.historical_matches), 1)
        self.assertGreaterEqual(len(diag.telemetry_evidence), 1)

    def test_agent_3_dependency_graph(self):
        summary = self.agent_3.get_topology_summary()
        self.assertEqual(summary["node_count"], 5)
        self.assertEqual(summary["edge_count"], 4)
        self.assertFalse(summary["has_circular_dependencies"])
        self.assertIn("SVC-02-ORDER", summary["pagerank"])
        
        # Test impact simulation
        impact = self.agent_3.analyze_impact("SVC-04-PAYMENT", cascade_depth=3)
        self.assertGreaterEqual(impact.blast_radius_index, 0.0)
        self.assertLessEqual(impact.blast_radius_index, 100.0)
        self.assertEqual(impact.root_service_id, "SVC-04-PAYMENT")

    def test_agent_4_safe_remediation(self):
        telemetry = TelemetryFrame(
            service_id="inventory-service",
            cpu_utilization=95.0,
            ram_utilization=50.0,
            disk_utilization=40.0,
            api_latency_ms=1800.0,
            network_latency_ms=10.0,
            packet_loss_pct=0.0,
            db_connections=20,
            db_pool_utilization=30.0,
            requests_per_minute=400.0,
            error_rate_pct=10.0
        )
        pred = self.agent_1.predict(telemetry)
        diag = self.agent_2.analyze("INC-TEST-002", pred, telemetry, "inventory-service")
        plan = self.agent_4.recommend_remediation(diag, blast_radius_score=45.0)
        
        self.assertIsNotNone(plan.allowlisted_policy_id)
        self.assertIsNotNone(plan.recommended_action)
        
        # Sandboxed execution
        result = self.agent_4.execute_remediation(plan, approved_by="Unit Test Safety Harness")
        self.assertEqual(result.execution_status, "SUCCESS")
        self.assertTrue(result.verification_passed)
        self.assertGreater(result.metrics_before["cpu_utilization"], result.metrics_after["cpu_utilization"])

    def test_multi_agent_orchestrator_full_lifecycle(self):
        degraded = TelemetryFrame(
            service_id="order-service",
            cpu_utilization=88.0,
            ram_utilization=86.0,
            disk_utilization=60.0,
            api_latency_ms=1600.0,
            network_latency_ms=20.0,
            packet_loss_pct=2.0,
            db_connections=75,
            db_pool_utilization=80.0,
            requests_per_minute=1500.0,
            error_rate_pct=8.5
        )
        lifecycle = self.orchestrator.process_telemetry(
            telemetry=degraded,
            auto_execute_recovery=True,
            approved_by="Test Orchestrator Harness"
        )
        
        self.assertIsNotNone(lifecycle.incident_id)
        self.assertIsNotNone(lifecycle.prediction)
        self.assertIsNotNone(lifecycle.diagnosis)
        self.assertIsNotNone(lifecycle.impact)
        self.assertIsNotNone(lifecycle.recovery_plan)
        self.assertIsNotNone(lifecycle.execution_result)
        self.assertEqual(lifecycle.status, "VERIFIED")
        self.assertGreaterEqual(len(lifecycle.audit_trail), 6)

if __name__ == "__main__":
    unittest.main()

