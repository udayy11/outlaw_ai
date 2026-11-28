"""
Standardized Dataset Generator for Outlaw AI Multi-Agent Platform.
Generates:
1. telemetry_dataset.csv: 25,000 records across 4 microservices over a 30-day timeline
   Features: CPU, RAM, Disk, API Latency, Network Latency, Packet Loss, DB Connections,
             DB Pool Util, RPM, Error Rate, Failure Risk (LOW, MEDIUM, HIGH, CRITICAL).
2. historical_incidents.csv: Verified historical incident records for Agent 2.
3. recovery_history.csv: Historical recovery executions and outcomes for Agent 4.
4. dependency_config.json: Canonical topology mapping for Agent 3.
"""

import os
import json
import hashlib
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

DATA_DIR = os.path.dirname(os.path.abspath(__file__))
os.makedirs(DATA_DIR, exist_ok=True)

SERVICES = ["SVC-01-USER", "SVC-02-ORDER", "SVC-03-INVENTORY", "SVC-04-PAYMENT"]

FAILURE_CATEGORIES = [
    "HIGH_API_LATENCY",
    "HTTP_500_ERROR_SPIKE",
    "SERVICE_INSTANCE_CRASH",
    "CPU_OVERLOAD",
    "MEMORY_LEAK_OOM",
    "NETWORK_TIMEOUT",
    "SUDDEN_TRAFFIC_SPIKE",
]

def generate_telemetry_dataset(num_records=25000, seed=42):
    np.random.seed(seed)
    start_time = datetime(2026, 1, 1, 0, 0, 0)
    
    records = []
    # 25,000 records split across 4 microservices
    time_steps = num_records // len(SERVICES)
    time_delta = timedelta(days=30) / time_steps

    incident_counter = 1
    
    for svc_idx, svc in enumerate(SERVICES):
        curr_time = start_time
        base_cpu = 25.0 + svc_idx * 5.0
        base_ram = 45.0 + svc_idx * 3.0
        base_disk = 50.0 + svc_idx * 2.0
        base_latency = 45.0 + svc_idx * 15.0
        base_rpm = 1200 + svc_idx * 300
        
        in_incident = False
        incident_type = None
        incident_id = None
        incident_duration_left = 0
        
        for step in range(time_steps):
            # Check if entering an incident (approx 8% of observations have elevated risk)
            if not in_incident and np.random.rand() < 0.035:
                in_incident = True
                incident_type = np.random.choice(FAILURE_CATEGORIES)
                incident_id = f"INC-HIST-{incident_counter:04d}"
                incident_counter += 1
                incident_duration_left = np.random.randint(15, 45)
            
            # Baseline metrics with stochastic noise
            cpu = np.clip(np.random.normal(base_cpu, 5.0), 5.0, 100.0)
            ram = np.clip(np.random.normal(base_ram, 3.0), 10.0, 100.0)
            disk = np.clip(np.random.normal(base_disk, 1.5) + (step / time_steps) * 8.0, 20.0, 99.0)
            api_latency = np.clip(np.random.normal(base_latency, 8.0), 5.0, 5000.0)
            net_latency = np.clip(np.random.normal(2.5, 0.8), 0.5, 200.0)
            packet_loss = np.clip(np.random.exponential(0.02), 0.0, 15.0)
            db_conn = int(np.clip(np.random.normal(32, 6), 5, 200))
            db_pool_util = np.clip((db_conn / 100.0) * 100.0 + np.random.normal(0, 3), 5.0, 100.0)
            rpm = np.clip(np.random.normal(base_rpm, 120), 100, 15000)
            error_rate = np.clip(np.random.exponential(0.15), 0.0, 100.0)
            
            risk_level = "LOW"
            failure_imminent_30m = 0
            
            # Inject failure signature when incident is active
            if in_incident:
                if incident_type == "HIGH_API_LATENCY":
                    api_latency += np.random.uniform(400, 2500)
                    risk_level = "HIGH" if incident_duration_left < 10 else "MEDIUM"
                elif incident_type == "HTTP_500_ERROR_SPIKE":
                    error_rate += np.random.uniform(15, 65)
                    api_latency += np.random.uniform(100, 400)
                    risk_level = "CRITICAL" if error_rate > 35 else "HIGH"
                elif incident_type == "SERVICE_INSTANCE_CRASH":
                    packet_loss += np.random.uniform(5, 30)
                    error_rate += np.random.uniform(40, 95)
                    risk_level = "CRITICAL"
                elif incident_type == "CPU_OVERLOAD":
                    cpu = np.clip(np.random.uniform(88, 99.5), 0, 100)
                    api_latency += np.random.uniform(200, 800)
                    risk_level = "HIGH"
                elif incident_type == "MEMORY_LEAK_OOM":
                    ram = np.clip(np.random.uniform(85, 99.2), 0, 100)
                    risk_level = "CRITICAL" if ram > 94 else "HIGH"
                elif incident_type == "NETWORK_TIMEOUT":
                    net_latency += np.random.uniform(150, 800)
                    packet_loss += np.random.uniform(8, 25)
                    risk_level = "HIGH"
                elif incident_type == "SUDDEN_TRAFFIC_SPIKE":
                    rpm += np.random.uniform(4000, 12000)
                    cpu += np.random.uniform(25, 45)
                    db_pool_util = np.clip(db_pool_util + 35, 0, 100)
                    risk_level = "MEDIUM" if cpu < 85 else "HIGH"
                
                failure_imminent_30m = 1 if risk_level in ["HIGH", "CRITICAL"] else 0
                incident_duration_left -= 1
                if incident_duration_left <= 0:
                    in_incident = False
                    incident_type = None
                    incident_id = None
            
            records.append({
                "timestamp": curr_time.isoformat(),
                "service_id": svc,
                "cpu_utilization": round(float(cpu), 2),
                "ram_utilization": round(float(ram), 2),
                "disk_utilization": round(float(disk), 2),
                "api_latency_ms": round(float(api_latency), 2),
                "network_latency_ms": round(float(net_latency), 2),
                "packet_loss_pct": round(float(packet_loss), 3),
                "db_connections": int(db_conn),
                "db_pool_utilization": round(float(db_pool_util), 2),
                "requests_per_minute": round(float(rpm), 1),
                "error_rate_pct": round(float(error_rate), 2),
                "incident_id": incident_id if in_incident else "NONE",
                "failure_category": incident_type if in_incident else "NORMAL",
                "risk_level": risk_level,
                "failure_imminent_30m": failure_imminent_30m,
            })
            curr_time += time_delta
            
    df = pd.DataFrame(records)
    # Sort chronologically by timestamp
    df["dt"] = pd.to_datetime(df["timestamp"], format="ISO8601")
    df = df.sort_values("dt").reset_index(drop=True).drop(columns=["dt"])
    
    csv_path = os.path.join(DATA_DIR, "telemetry_dataset.csv")
    df.to_csv(csv_path, index=False)
    print(f"Generated telemetry_dataset.csv: {len(df)} records at {csv_path}")
    return df

def generate_historical_incidents():
    incidents = [
        {
            "incident_id": "INC-001",
            "service_id": "SVC-04-PAYMENT",
            "failure_category": "HIGH_API_LATENCY",
            "symptoms_description": "Payment Gateway API latency elevated to 2850ms. High socket connection hold-time and downstream thread pool blocking.",
            "verified_root_cause": "External payment gateway endpoint latency timeout and connection pool exhaustion.",
            "contributing_metrics": "api_latency_ms=2850, db_pool_utilization=94.5%, thread_saturation=96%",
            "recommended_investigation": "Verify upstream gateway TLS handshake latency, check socket wait times, enable circuit breaker fallback.",
            "recovery_outcome": "RECOVERED_CIRCUIT_BREAKER",
            "mttr_seconds": 45,
        },
        {
            "incident_id": "INC-002",
            "service_id": "SVC-04-PAYMENT",
            "failure_category": "HTTP_500_ERROR_SPIKE",
            "symptoms_description": "HTTP 500 internal server error spike reaching 52% error rate during credit card webhook verification.",
            "verified_root_cause": "Uncaught JSON parsing exception in webhook deserializer following upstream schema update.",
            "contributing_metrics": "error_rate_pct=52.4%, api_latency_ms=180, requests_per_minute=2400",
            "recommended_investigation": "Inspect application error stacktraces, isolate deserialization filter, rollback recent schema change.",
            "recovery_outcome": "RECOVERED_ROLLBACK",
            "mttr_seconds": 120,
        },
        {
            "incident_id": "INC-003",
            "service_id": "SVC-03-INVENTORY",
            "failure_category": "SERVICE_INSTANCE_CRASH",
            "symptoms_description": "Inventory service pod terminated unexpectedly with exit code 137. Readiness probe failures.",
            "verified_root_cause": "Kubernetes OOMKilled signal triggered by unbounded product catalog cache growth.",
            "contributing_metrics": "ram_utilization=99.8%, packet_loss_pct=14.2%, error_rate_pct=88.5%",
            "recommended_investigation": "Review memory heap dump, verify eviction policy, restart replica with bounded cache heap.",
            "recovery_outcome": "RECOVERED_RESTART",
            "mttr_seconds": 38,
        },
        {
            "incident_id": "INC-004",
            "service_id": "SVC-02-ORDER",
            "failure_category": "CPU_OVERLOAD",
            "symptoms_description": "Order processing compute saturation sustained at 98.6% for 120 seconds. Event loop blocked.",
            "verified_root_cause": "Unindexed database query executed inside sequential order dispatch loop causing CPU spinning.",
            "contributing_metrics": "cpu_utilization=98.6%, api_latency_ms=640, requests_per_minute=3200",
            "recommended_investigation": "Inspect slow query logs, identify table scan on order_items table, scale horizontal replicas.",
            "recovery_outcome": "RECOVERED_SCALE_REPLICAS",
            "mttr_seconds": 85,
        },
        {
            "incident_id": "INC-005",
            "service_id": "SVC-03-INVENTORY",
            "failure_category": "MEMORY_LEAK_OOM",
            "symptoms_description": "Monotonic RAM consumption increase of 250MB/min with zero garbage collection reclaim.",
            "verified_root_cause": "Stale event listener accumulation in websocket dispatch channel preventing socket release.",
            "contributing_metrics": "ram_utilization=94.2%, db_connections=78, requests_per_minute=1800",
            "recommended_investigation": "Profile object retention graph, drain in-flight websocket clients, recycle container instances.",
            "recovery_outcome": "RECOVERED_RECYCLE_CONNECTIONS",
            "mttr_seconds": 92,
        },
        {
            "incident_id": "INC-006",
            "service_id": "SVC-02-ORDER",
            "failure_category": "NETWORK_TIMEOUT",
            "symptoms_description": "Connection timed out between Order Service and Payment Service. TCP SYN retries failing.",
            "verified_root_cause": "Inter-pod network ingress packet drop caused by misconfigured security group routing rule.",
            "contributing_metrics": "network_latency_ms=450, packet_loss_pct=18.4%, error_rate_pct=41.2%",
            "recommended_investigation": "Check kube-proxy iptables sync, test inter-node MTU, switch traffic to redundant network endpoint.",
            "recovery_outcome": "RECOVERED_ENDPOINT_SWITCH",
            "mttr_seconds": 60,
        },
        {
            "incident_id": "INC-007",
            "service_id": "SVC-02-ORDER",
            "failure_category": "SUDDEN_TRAFFIC_SPIKE",
            "symptoms_description": "Order ingress traffic surged from 1200 RPM to 9500 RPM within 45 seconds during flash sale event.",
            "verified_root_cause": "Flash campaign traffic surge exceeding provisioned ingress connection limits.",
            "contributing_metrics": "requests_per_minute=9500, cpu_utilization=84.2%, db_pool_utilization=91%",
            "recommended_investigation": "Activate dynamic rate limiter, scale worker replicas, queue non-priority notifications.",
            "recovery_outcome": "RECOVERED_SCALE_REPLICAS",
            "mttr_seconds": 40,
        },
        {
            "incident_id": "INC-008",
            "service_id": "SVC-01-USER",
            "failure_category": "HTTP_500_ERROR_SPIKE",
            "symptoms_description": "User authentication endpoint returning HTTP 500 for OAuth token validation.",
            "verified_root_cause": "Redis session store token cache connection pool exhausted during peak login period.",
            "contributing_metrics": "error_rate_pct=34.8%, db_connections=98, db_pool_utilization=98.5%",
            "recommended_investigation": "Recycle idle Redis connections, increase maximum client pool size, flush stale sessions.",
            "recovery_outcome": "RECOVERED_RECYCLE_CONNECTIONS",
            "mttr_seconds": 55,
        },
        {
            "incident_id": "INC-009",
            "service_id": "SVC-04-PAYMENT",
            "failure_category": "CPU_OVERLOAD",
            "symptoms_description": "Crypto hashing and signature verification workers maxing out CPU cores at 96.5%.",
            "verified_root_cause": "High volume of concurrent webhook signature verifications without hardware acceleration.",
            "contributing_metrics": "cpu_utilization=96.5%, api_latency_ms=780, requests_per_minute=4200",
            "recommended_investigation": "Offload verification to asynchronous worker pool, scale replica count by 2 pods.",
            "recovery_outcome": "RECOVERED_SCALE_REPLICAS",
            "mttr_seconds": 70,
        },
        {
            "incident_id": "INC-010",
            "service_id": "SVC-03-INVENTORY",
            "failure_category": "HIGH_API_LATENCY",
            "symptoms_description": "Stock lookup query latency spiked to 1950ms during multi-item inventory lock checks.",
            "verified_root_cause": "Row-level lock contention on top 5 hot inventory stock database rows.",
            "contributing_metrics": "api_latency_ms=1950, db_pool_utilization=92.0%, db_connections=85",
            "recommended_investigation": "Inspect database lock wait tree, enable optimistic lock fallback, recycle deadlocked sessions.",
            "recovery_outcome": "RECOVERED_RECYCLE_CONNECTIONS",
            "mttr_seconds": 50,
        },
    ]
    df = pd.DataFrame(incidents)
    csv_path = os.path.join(DATA_DIR, "historical_incidents.csv")
    df.to_csv(csv_path, index=False)
    print(f"Generated historical_incidents.csv: {len(df)} records at {csv_path}")
    return df

def generate_recovery_history():
    recoveries = [
        {"recovery_id": "REC-001", "incident_id": "INC-001", "failure_condition": "HIGH_API_LATENCY", "candidate_action": "ENABLE_CIRCUIT_BREAKER", "execution_status": "SUCCESS", "pre_latency_ms": 2850, "post_latency_ms": 78, "pre_error_pct": 28.5, "post_error_pct": 0.0, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-002", "incident_id": "INC-002", "failure_condition": "HTTP_500_ERROR_SPIKE", "candidate_action": "ROLLBACK_DEPLOYMENT", "execution_status": "SUCCESS", "pre_latency_ms": 180, "post_latency_ms": 42, "pre_error_pct": 52.4, "post_error_pct": 0.1, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-003", "incident_id": "INC-003", "failure_condition": "SERVICE_INSTANCE_CRASH", "candidate_action": "RESTART_INSTANCE", "execution_status": "SUCCESS", "pre_latency_ms": 1200, "post_latency_ms": 55, "pre_error_pct": 88.5, "post_error_pct": 0.0, "reversible": False, "rollback_invoked": False},
        {"recovery_id": "REC-004", "incident_id": "INC-004", "failure_condition": "CPU_OVERLOAD", "candidate_action": "SCALE_REPLICAS", "execution_status": "SUCCESS", "pre_latency_ms": 640, "post_latency_ms": 68, "pre_error_pct": 14.2, "post_error_pct": 0.0, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-005", "incident_id": "INC-005", "failure_condition": "MEMORY_LEAK_OOM", "candidate_action": "RECYCLE_STALE_CONNECTIONS", "execution_status": "SUCCESS", "pre_latency_ms": 420, "post_latency_ms": 48, "pre_error_pct": 18.0, "post_error_pct": 0.2, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-006", "incident_id": "INC-006", "failure_condition": "NETWORK_TIMEOUT", "candidate_action": "SWITCH_HEALTHY_ENDPOINT", "execution_status": "SUCCESS", "pre_latency_ms": 450, "post_latency_ms": 32, "pre_error_pct": 41.2, "post_error_pct": 0.0, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-007", "incident_id": "INC-007", "failure_condition": "SUDDEN_TRAFFIC_SPIKE", "candidate_action": "SCALE_REPLICAS", "execution_status": "SUCCESS", "pre_latency_ms": 580, "post_latency_ms": 72, "pre_error_pct": 8.5, "post_error_pct": 0.0, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-008", "incident_id": "INC-008", "failure_condition": "HTTP_500_ERROR_SPIKE", "candidate_action": "RECYCLE_STALE_CONNECTIONS", "execution_status": "SUCCESS", "pre_latency_ms": 320, "post_latency_ms": 38, "pre_error_pct": 34.8, "post_error_pct": 0.1, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-009", "incident_id": "INC-009", "failure_condition": "CPU_OVERLOAD", "candidate_action": "SCALE_REPLICAS", "execution_status": "SUCCESS", "pre_latency_ms": 780, "post_latency_ms": 82, "pre_error_pct": 12.0, "post_error_pct": 0.0, "reversible": True, "rollback_invoked": False},
        {"recovery_id": "REC-010", "incident_id": "INC-010", "failure_condition": "HIGH_API_LATENCY", "candidate_action": "RECYCLE_STALE_CONNECTIONS", "execution_status": "SUCCESS", "pre_latency_ms": 1950, "post_latency_ms": 65, "pre_error_pct": 19.5, "post_error_pct": 0.0, "reversible": True, "rollback_invoked": False},
    ]
    df = pd.DataFrame(recoveries)
    csv_path = os.path.join(DATA_DIR, "recovery_history.csv")
    df.to_csv(csv_path, index=False)
    print(f"Generated recovery_history.csv: {len(df)} records at {csv_path}")
    return df

def generate_dependency_config():
    config = {
        "version": "1.0.0",
        "description": "Outlaw AI Microservices Dependency Topology",
        "services": [
            {
                "id": "SVC-01-USER",
                "name": "User Service",
                "tier": "frontend_gateway",
                "criticality": 0.85,
                "port": 8001,
                "dependencies": []
            },
            {
                "id": "SVC-02-ORDER",
                "name": "Order Service",
                "tier": "core_business",
                "criticality": 0.95,
                "port": 8002,
                "dependencies": ["SVC-01-USER", "SVC-03-INVENTORY", "SVC-04-PAYMENT"]
            },
            {
                "id": "SVC-03-INVENTORY",
                "name": "Inventory Service",
                "tier": "fulfillment",
                "criticality": 0.80,
                "port": 8003,
                "dependencies": []
            },
            {
                "id": "SVC-04-PAYMENT",
                "name": "Payment Service",
                "tier": "external_gateway",
                "criticality": 0.90,
                "port": 8004,
                "dependencies": []
            },
            {
                "id": "SVC-05-NOTIFICATION",
                "name": "Notification Service",
                "tier": "auxiliary",
                "criticality": 0.50,
                "port": 8005,
                "dependencies": ["SVC-02-ORDER"]
            }
        ],
        "edges": [
            {"source": "SVC-02-ORDER", "target": "SVC-01-USER", "type": "AUTH_VERIFY", "sync": True},
            {"source": "SVC-02-ORDER", "target": "SVC-03-INVENTORY", "type": "RESERVE_STOCK", "sync": True},
            {"source": "SVC-02-ORDER", "target": "SVC-04-PAYMENT", "type": "PROCESS_CHARGE", "sync": True},
            {"source": "SVC-05-NOTIFICATION", "target": "SVC-02-ORDER", "type": "ORDER_STATUS_POLL", "sync": False}
        ]
    }
    json_path = os.path.join(DATA_DIR, "dependency_config.json")
    with open(json_path, "w") as f:
        json.dump(config, f, indent=2)
    print(f"Generated dependency_config.json at {json_path}")
    return config

if __name__ == "__main__":
    generate_telemetry_dataset()
    generate_historical_incidents()
    generate_recovery_history()
    generate_dependency_config()
    print("All canonical datasets generated successfully!")

