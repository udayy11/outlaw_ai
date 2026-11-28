"""
Master Training and Evaluation Pipeline for Outlaw AI Multi-Agent Platform.
Trains:
- Agent 1: RandomForestClassifier & IsolationForest
- Agent 2: TF-IDF Vectorizer & Root Cause Classifier
- Agent 3: NetworkX Dependency Topology & GraphML
- Agent 4: Recovery Recommendation Model
Outputs full evaluation metrics reports.
"""

import os
import sys
import json

# Ensure project root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from agents.agent_1_predictive_failure import PredictiveFailureAgent
from agents.agent_2_root_cause import RootCauseAnalysisAgent
from agents.agent_3_dependency_intelligence import DependencyIntelligenceAgent
from agents.agent_4_autonomous_recovery import AutonomousRecoveryAgent

def run_training_pipeline():
    print("=" * 70)
    print("🚀 Outlaw AI MULTI-AGENT PLATFORM — MODEL TRAINING & EVALUATION PIPELINE")
    print("=" * 70)
    
    # 1. Train Agent 1
    print("\n[1/4] Training Agent 1 (Predictive Failure Agent)...")
    a1 = PredictiveFailureAgent()
    m1 = a1.train()
    print("Agent 1 Evaluation Summary:")
    print(f" - Accuracy:  {m1['evaluation_metrics']['accuracy']:.4f}")
    print(f" - Precision: {m1['evaluation_metrics']['precision']:.4f}")
    print(f" - Recall:    {m1['evaluation_metrics']['recall']:.4f}")
    print(f" - F1-Score:  {m1['evaluation_metrics']['f1_score']:.4f}")
    print(f" - ROC-AUC:   {m1['evaluation_metrics']['roc_auc']:.4f}")
    print(f" - PR-AUC:    {m1['evaluation_metrics']['pr_auc']:.4f}")

    # 2. Train Agent 2
    print("\n[2/4] Training Agent 2 (Root Cause Analysis Agent)...")
    a2 = RootCauseAnalysisAgent()
    m2 = a2.train()
    print("Agent 2 Index Summary:")
    print(f" - Indexed Incidents: {m2['indexed_incidents_count']}")
    print(f" - Vocabulary Size:   {m2['vocabulary_size']}")
    print(f" - Failure Classes:   {len(m2['known_categories'])}")

    # 3. Build Agent 3
    print("\n[3/4] Building Agent 3 (Dependency Intelligence Agent)...")
    a3 = DependencyIntelligenceAgent()
    a3.build_graph()
    m3 = a3.metadata
    print("Agent 3 Topology Summary:")
    print(f" - Nodes: {m3['node_count']}")
    print(f" - Edges: {m3['edge_count']}")
    print(f" - Circular Dependencies: {m3['has_circular_dependencies']}")

    # 4. Train Agent 4
    print("\n[4/4] Training Agent 4 (Autonomous Recovery Agent)...")
    a4 = AutonomousRecoveryAgent()
    m4 = a4.train()
    print("Agent 4 Recovery Summary:")
    print(f" - Historical Records: {m4['history_records_count']}")
    print(f" - Supported Policies:  {len(m4['supported_actions'])}")

    print("\n" + "=" * 70)
    print("✅ ALL FOUR AI AGENTS TRAINED, EVALUATED, AND PERSISTED SUCCESSFULLY!")
    print("=" * 70)

if __name__ == "__main__":
    run_training_pipeline()

