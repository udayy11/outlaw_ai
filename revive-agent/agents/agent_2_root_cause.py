"""
Agent 2: Root Cause Analysis Agent
Investigates detected incidents, correlates telemetry evidence,
retrieves similar historical incidents using TF-IDF & Cosine Similarity,
and predicts probable root cause categories using verified historical models.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Optional
from datetime import datetime
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.ensemble import RandomForestClassifier
from orchestration.schemas import (
    DiagnosticReport, HistoricalMatch, PredictionReport, TelemetryFrame
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "models", "agent_2")
DATA_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(MODEL_DIR, exist_ok=True)

ROOT_CAUSE_CATEGORIES = [
    "EXTERNAL_GATEWAY_TIMEOUT",
    "UNCAUGHT_SCHEMA_EXCEPTION",
    "UNBOUNDED_CACHE_OOM",
    "SLOW_QUERY_THREAD_LOCK",
    "WEBSOCKET_SOCKET_LEAK",
    "ROUTING_NETWORK_DROP",
    "TRAFFIC_SURGE_SATURATION",
    "REDIS_POOL_EXHAUSTION",
    "CONCURRENT_CRYPTO_HASHING",
    "DATABASE_ROW_LOCK_CONTENTION"
]

class RootCauseAnalysisAgent:
    def __init__(self):
        self.agent_id = "agent-2-root-cause"
        self.version = "2.4.0"
        self.tfidf_vectorizer: Optional[TfidfVectorizer] = None
        self.historical_vectors: Optional[Any] = None
        self.historical_df: Optional[pd.DataFrame] = None
        self.classifier: Optional[RandomForestClassifier] = None
        self.metadata: Dict[str, Any] = {}
        self.load_models()

    def train(self, incidents_path: Optional[str] = None) -> Dict[str, Any]:
        if incidents_path is None:
            incidents_path = os.path.join(DATA_DIR, "historical_incidents.csv")
            
        if not os.path.exists(incidents_path):
            raise FileNotFoundError(f"Historical incidents dataset not found at {incidents_path}")
            
        print(f"[{self.agent_id}] Loading historical incidents from {incidents_path}...")
        df = pd.read_csv(incidents_path)
        self.historical_df = df
        
        # 1. TF-IDF Vectorizer over symptoms & root causes
        corpus = (
            df["failure_category"] + " " +
            df["symptoms_description"] + " " +
            df["contributing_metrics"]
        ).tolist()
        
        vectorizer = TfidfVectorizer(max_features=250, stop_words="english")
        historical_vectors = vectorizer.fit_transform(corpus)
        
        # 2. Random Forest Root Cause Classifier
        # Map failure categories to indices
        categories = df["failure_category"].unique().tolist()
        y_labels = [categories.index(c) for c in df["failure_category"]]
        
        classifier = RandomForestClassifier(n_estimators=50, random_state=42)
        classifier.fit(historical_vectors.toarray(), y_labels)
        
        self.tfidf_vectorizer = vectorizer
        self.historical_vectors = historical_vectors
        self.classifier = classifier
        
        self.metadata = {
            "agent_id": self.agent_id,
            "version": self.version,
            "training_timestamp": datetime.utcnow().isoformat(),
            "indexed_incidents_count": len(df),
            "known_categories": categories,
            "vocabulary_size": len(vectorizer.vocabulary_),
            "status": "OPERATIONAL",
        }
        
        # Persist artifacts
        joblib.dump(vectorizer, os.path.join(MODEL_DIR, "tfidf_vectorizer.joblib"))
        joblib.dump(historical_vectors, os.path.join(MODEL_DIR, "historical_vectors.joblib"))
        joblib.dump(classifier, os.path.join(MODEL_DIR, "root_cause_classifier.joblib"))
        joblib.dump(df, os.path.join(MODEL_DIR, "indexed_incidents.joblib"))
        with open(os.path.join(MODEL_DIR, "metadata.json"), "w") as f:
            json.dump(self.metadata, f, indent=2)
            
        print(f"[{self.agent_id}] Trained TF-IDF index over {len(df)} historical incidents.")
        return self.metadata

    def load_models(self):
        vec_path = os.path.join(MODEL_DIR, "tfidf_vectorizer.joblib")
        hist_vec_path = os.path.join(MODEL_DIR, "historical_vectors.joblib")
        clf_path = os.path.join(MODEL_DIR, "root_cause_classifier.joblib")
        df_path = os.path.join(MODEL_DIR, "indexed_incidents.joblib")
        meta_path = os.path.join(MODEL_DIR, "metadata.json")
        
        if os.path.exists(vec_path) and os.path.exists(hist_vec_path) and os.path.exists(df_path):
            self.tfidf_vectorizer = joblib.load(vec_path)
            self.historical_vectors = joblib.load(hist_vec_path)
            self.classifier = joblib.load(clf_path) if os.path.exists(clf_path) else None
            self.historical_df = joblib.load(df_path)
            if os.path.exists(meta_path):
                with open(meta_path, "r") as f:
                    self.metadata = json.load(f)
            print(f"[{self.agent_id}] Loaded TF-IDF index and incident repository.")
        else:
            print(f"[{self.agent_id}] Models not found. Training required.")

    def analyze(
        self,
        incident_id: str,
        prediction: PredictionReport,
        telemetry: TelemetryFrame,
        service_id: Optional[str] = None
    ) -> DiagnosticReport:
        if self.tfidf_vectorizer is None or self.historical_df is None:
            self.train()
            
        svc = service_id or prediction.service_id
        
        # Synthesize diagnostic query text from live telemetry and prediction
        query_text = (
            f"Service {svc} elevated risk {prediction.risk_level}. "
            f"CPU: {telemetry.cpu_utilization}%, RAM: {telemetry.ram_utilization}%, "
            f"Latency: {telemetry.api_latency_ms}ms, Error Rate: {telemetry.error_rate_pct}%, "
            f"DB Pool: {telemetry.db_pool_utilization}%, RPM: {telemetry.requests_per_minute}. "
            f"Anomalies: {', '.join(prediction.contributing_features.keys())}"
        )
        
        # 1. Compute Cosine Similarity against historical incidents
        query_vec = self.tfidf_vectorizer.transform([query_text])
        similarities = cosine_similarity(query_vec, self.historical_vectors)[0]
        
        # Retrieve top 5 closest historical matches
        top_indices = np.argsort(similarities)[::-1][:5]
        matches: List[HistoricalMatch] = []
        for idx in top_indices:
            row = self.historical_df.iloc[idx]
            sim = float(similarities[idx])
            matches.append(HistoricalMatch(
                incident_id=str(row["incident_id"]),
                similarity_score=round(sim, 4),
                failure_category=str(row["failure_category"]),
                verified_root_cause=str(row["verified_root_cause"]),
                recovery_outcome=str(row["recovery_outcome"]),
            ))
            
        # Top matched cause & ranked causes
        primary_match = matches[0] if matches else None
        probable_cause = (
            primary_match.verified_root_cause
            if primary_match and primary_match.similarity_score > 0.15
            else "Uncorrelated multi-metric threshold deviation"
        )
        
        ranked_causes = [
            {
                "rank": i + 1,
                "candidate_cause": m.verified_root_cause,
                "category": m.failure_category,
                "confidence_score": round(m.similarity_score * 100.0, 1),
                "historical_reference_id": m.incident_id,
            }
            for i, m in enumerate(matches)
        ]
        
        # 2. Correlate Supporting Evidence vs Contradictory Evidence
        supporting_evidence = []
        contradictory_evidence = []
        
        if telemetry.cpu_utilization > 80.0:
            supporting_evidence.append(f"CPU utilization sustained at {telemetry.cpu_utilization:.1f}% indicates compute saturation.")
        else:
            contradictory_evidence.append(f"CPU utilization is nominal at {telemetry.cpu_utilization:.1f}%; compute exhaustion unlikely.")
            
        if telemetry.api_latency_ms > 400.0:
            supporting_evidence.append(f"API response latency elevated to {telemetry.api_latency_ms:.0f}ms (threshold: 400ms).")
        else:
            contradictory_evidence.append(f"API latency is nominal at {telemetry.api_latency_ms:.0f}ms.")
            
        if telemetry.error_rate_pct > 5.0:
            supporting_evidence.append(f"HTTP 5xx error rate spiked to {telemetry.error_rate_pct:.1f}%.")
        else:
            contradictory_evidence.append(f"HTTP error rate is under control ({telemetry.error_rate_pct:.1f}%).")
            
        if telemetry.db_pool_utilization > 85.0:
            supporting_evidence.append(f"Database connection pool saturated at {telemetry.db_pool_utilization:.1f}%.")
            
        if telemetry.ram_utilization > 85.0:
            supporting_evidence.append(f"Resident memory working set saturated at {telemetry.ram_utilization:.1f}%.")
            
        # Uncertainty metric (100 - highest similarity %)
        top_sim = matches[0].similarity_score if matches else 0.0
        confidence = round(min(98.5, max(30.0, top_sim * 100.0 + 20.0)), 1)
        uncertainty = round(100.0 - confidence, 1)
        
        recommendations = [
            f"Cross-reference telemetry against historical incident {matches[0].incident_id if matches else 'N/A'}.",
            f"Check socket hold-time and thread state on target {svc}.",
            "Evaluate candidate recovery policy before executing disruptive mutations."
        ]
        
        return DiagnosticReport(
            execution_id=prediction.execution_id,
            incident_id=incident_id,
            service_id=svc,
            probable_root_cause=probable_cause,
            confidence_score=confidence,
            uncertainty_score=uncertainty,
            ranked_candidate_causes=ranked_causes,
            historical_matches=matches,
            telemetry_evidence=supporting_evidence,
            contradictory_evidence=contradictory_evidence,
            investigation_recommendations=recommendations,
        )
