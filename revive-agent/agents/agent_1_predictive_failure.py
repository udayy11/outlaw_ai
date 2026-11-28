"""
Agent 1: Predictive Failure Agent
Enterprise-grade infrastructure failure prediction and unsupervised anomaly detection.
Models:
1. RandomForestClassifier for failure risk & 30-minute advance forecast.
2. IsolationForest for unsupervised metric anomaly detection.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, Optional
from datetime import datetime
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, average_precision_score, confusion_matrix
)
from orchestration.schemas import PredictionReport, TelemetryFrame, RiskLevel

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "models", "agent_1")
DATA_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(MODEL_DIR, exist_ok=True)

FEATURE_COLS = [
    "cpu_utilization", "ram_utilization", "disk_utilization",
    "api_latency_ms", "network_latency_ms", "packet_loss_pct",
    "db_connections", "db_pool_utilization", "requests_per_minute",
    "error_rate_pct"
]

ENGINEERED_COLS = [
    "cpu_utilization_diff", "ram_utilization_diff", "api_latency_ms_diff", "error_rate_pct_diff",
    "cpu_ram_product", "latency_error_ratio"
]

ALL_FEATURES = FEATURE_COLS + ENGINEERED_COLS

class PredictiveFailureAgent:
    def __init__(self):
        self.agent_id = "agent-1-predictive-failure"
        self.version = "2.4.0"
        self.rf_model: Optional[RandomForestClassifier] = None
        self.iso_forest: Optional[IsolationForest] = None
        self.metadata: Dict[str, Any] = {}
        self.recent_history: Dict[str, list] = {}
        self.load_models()

    def engineer_features(self, df: pd.DataFrame) -> pd.DataFrame:
        df = df.copy()
        for col in ["cpu_utilization", "ram_utilization", "api_latency_ms", "error_rate_pct"]:
            df[f"{col}_diff"] = df[col].diff().fillna(0.0)
        df["cpu_ram_product"] = (df["cpu_utilization"] * df["ram_utilization"]) / 100.0
        df["latency_error_ratio"] = (df["api_latency_ms"] * (df["error_rate_pct"] + 0.1)) / 100.0
        return df

    def train(self, data_path: Optional[str] = None) -> Dict[str, Any]:
        if data_path is None:
            data_path = os.path.join(DATA_DIR, "telemetry_dataset.csv")
            
        if not os.path.exists(data_path):
            raise FileNotFoundError(f"Training dataset not found at {data_path}")
            
        print(f"[{self.agent_id}] Loading dataset from {data_path}...")
        df = pd.read_csv(data_path)
        
        # Chronological sorting & feature engineering
        df = self.engineer_features(df)
        
        X = df[ALL_FEATURES]
        y_binary = df["failure_imminent_30m"]
        
        # Chronological train/test split (80% train, 20% test to prevent temporal data leakage)
        split_idx = int(len(df) * 0.8)
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train, y_test = y_binary.iloc[:split_idx], y_binary.iloc[split_idx:]
        
        # 1. Random Forest Classifier
        print(f"[{self.agent_id}] Training Random Forest Classifier...")
        rf = RandomForestClassifier(
            n_estimators=100,
            max_depth=12,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        )
        rf.fit(X_train, y_train)
        
        # Evaluate Random Forest
        y_pred = rf.predict(X_test)
        y_prob = rf.predict_proba(X_test)[:, 1]
        
        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)
        roc_auc = roc_auc_score(y_test, y_prob)
        pr_auc = average_precision_score(y_test, y_prob)
        cm = confusion_matrix(y_test, y_pred).tolist()
        
        # 2. Isolation Forest (Unsupervised Anomaly Detector)
        print(f"[{self.agent_id}] Training Isolation Forest on baseline nominal patterns...")
        iso = IsolationForest(
            n_estimators=100,
            contamination=0.08,
            random_state=42,
            n_jobs=-1
        )
        iso.fit(X_train[y_train == 0]) # Fit primarily on healthy observations
        
        # Feature importance
        feature_importance = dict(zip(ALL_FEATURES, [round(float(v), 4) for v in rf.feature_importances_]))
        
        # Metadata
        self.metadata = {
            "agent_id": self.agent_id,
            "version": self.version,
            "training_timestamp": datetime.utcnow().isoformat(),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "features": ALL_FEATURES,
            "evaluation_metrics": {
                "accuracy": round(float(acc), 4),
                "precision": round(float(prec), 4),
                "recall": round(float(rec), 4),
                "f1_score": round(float(f1), 4),
                "roc_auc": round(float(roc_auc), 4),
                "pr_auc": round(float(pr_auc), 4),
                "confusion_matrix": cm,
            },
            "feature_importances": feature_importance,
            "supported_horizon": "30-minute advance forecast window supported by sustained trends",
        }
        
        # Save artifacts
        self.rf_model = rf
        self.iso_forest = iso
        joblib.dump(rf, os.path.join(MODEL_DIR, "random_forest.joblib"))
        joblib.dump(iso, os.path.join(MODEL_DIR, "isolation_forest.joblib"))
        with open(os.path.join(MODEL_DIR, "metadata.json"), "w") as f:
            json.dump(self.metadata, f, indent=2)
            
        print(f"[{self.agent_id}] Training completed successfully. Test F1={f1:.4f}, ROC-AUC={roc_auc:.4f}")
        return self.metadata

    def load_models(self):
        rf_path = os.path.join(MODEL_DIR, "random_forest.joblib")
        iso_path = os.path.join(MODEL_DIR, "isolation_forest.joblib")
        meta_path = os.path.join(MODEL_DIR, "metadata.json")
        
        if os.path.exists(rf_path) and os.path.exists(iso_path):
            self.rf_model = joblib.load(rf_path)
            self.iso_forest = joblib.load(iso_path)
            if os.path.exists(meta_path):
                with open(meta_path, "r") as f:
                    self.metadata = json.load(f)
            print(f"[{self.agent_id}] Loaded persisted models from {MODEL_DIR}")
        else:
            print(f"[{self.agent_id}] No persisted models found. Models require training.")

    def predict(self, telemetry: TelemetryFrame) -> PredictionReport:
        if self.rf_model is None or self.iso_forest is None:
            self.train()
            
        # Build single observation row
        raw_dict = telemetry.model_dump()
        service_id = raw_dict.get("service_id", "SVC-02-ORDER")
        
        # Track history for diff calculation
        if service_id not in self.recent_history:
            self.recent_history[service_id] = []
        self.recent_history[service_id].append(raw_dict)
        if len(self.recent_history[service_id]) > 10:
            self.recent_history[service_id].pop(0)
            
        prev = self.recent_history[service_id][-2] if len(self.recent_history[service_id]) > 1 else raw_dict
        
        features = {col: float(raw_dict.get(col, 0.0)) for col in FEATURE_COLS}
        features["cpu_utilization_diff"] = features["cpu_utilization"] - float(prev.get("cpu_utilization", features["cpu_utilization"]))
        features["ram_utilization_diff"] = features["ram_utilization"] - float(prev.get("ram_utilization", features["ram_utilization"]))
        features["api_latency_ms_diff"] = features["api_latency_ms"] - float(prev.get("api_latency_ms", features["api_latency_ms"]))
        features["error_rate_pct_diff"] = features["error_rate_pct"] - float(prev.get("error_rate_pct", features["error_rate_pct"]))
        features["cpu_ram_product"] = (features["cpu_utilization"] * features["ram_utilization"]) / 100.0
        features["latency_error_ratio"] = (features["api_latency_ms"] * (features["error_rate_pct"] + 0.1)) / 100.0
        
        row_df = pd.DataFrame([features])[ALL_FEATURES]
        
        # 1. Random Forest Inference
        rf_prob = float(self.rf_model.predict_proba(row_df)[0][1])
        failure_imminent = bool(rf_prob >= 0.5)
        
        # 2. Isolation Forest Inference
        iso_pred = int(self.iso_forest.predict(row_df)[0]) # -1 = anomaly, 1 = normal
        iso_score = float(self.iso_forest.decision_function(row_df)[0])
        is_anomaly = bool(iso_pred == -1)
        
        # Combined transparent risk score (0-100, explicitly not a calibrated probability)
        # Weighting: 70% supervised failure risk + 30% unsupervised anomaly severity
        anomaly_weight = max(0.0, min(1.0, -iso_score + 0.1)) if is_anomaly else 0.0
        combined_score = round(min(100.0, max(0.0, (rf_prob * 70.0) + (anomaly_weight * 30.0))), 2)
        
        # Assign Risk Level
        if combined_score >= 80.0 or (failure_imminent and combined_score >= 65.0):
            risk_level: RiskLevel = "CRITICAL"
        elif combined_score >= 50.0:
            risk_level = "HIGH"
        elif combined_score >= 25.0:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
            
        # Top contributing features
        contrib = {}
        for feat in ALL_FEATURES:
            val = float(features[feat])
            importance = self.metadata.get("feature_importances", {}).get(feat, 0.05)
            contrib[feat] = round(val * importance, 2)
        top_contrib = dict(sorted(contrib.items(), key=lambda x: x[1], reverse=True)[:5])
        
        summary = (
            f"Failure risk evaluated as {risk_level} (Score: {combined_score}/100). "
            f"Anomaly Detector: {'FLAGGED' if is_anomaly else 'NORMAL'}. "
            f"Leading signals: {', '.join(top_contrib.keys())}."
        )
        
        return PredictionReport(
            service_id=service_id,
            risk_level=risk_level,
            risk_score=combined_score,
            is_anomaly=is_anomaly,
            anomaly_score=round(iso_score, 4),
            failure_imminent_30m=failure_imminent,
            confidence=round(max(rf_prob, 1.0 - rf_prob), 4),
            contributing_features=top_contrib,
            prediction_summary=summary,
        )
