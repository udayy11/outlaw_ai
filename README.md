<<<<<<< HEAD
# outlaw_ai
=======
﻿# ⚡ Outlaw AI — Autonomous Infrastructure Intelligence & Self-Healing Platform

> **Predict • Investigate • Map • Self-Heal • Verify**  
> *An Enterprise-Grade Multi-Agent SRE Platform & Local Workstation Performance Optimizer*

---

## 🌟 Executive Summary

**Outlaw AI** is a hybrid autonomous infrastructure intelligence and self-healing platform. It unifies **host workstation performance optimization** (Phase A) with **cloud microservice resilience and multi-agent AI intelligence** (Phase B & C).

Designed with the visual sophistication of Linear, the clarity of Apple, and the functional elegance of Arc, Outlaw AI replaces traditional alert spam with a coordinated **Four-Agent SRE Pipeline** that predicts failures up to 30 minutes in advance, pinpoints root causes via historical vector retrieval, maps microservice cascading blast radiuses, and safely restores service health under strict cryptographic audit gates.

---

## 🏛️ System Architecture

```text
                               ┌────────────────────────────────┐
                               │       Incoming Telemetry       │
                               │  (Host & Microservice Influx)  │
                               └───────────────┬────────────────┘
                                               │
                                               ▼
     ┌───────────────────────────────────────────────────────────────────────────────────┐
     │  AGENT 1: PREDICTIVE FAILURE AGENT (RF Classifier + Isolation Forest)             │
     │  - Evaluates 30-minute advance failure probability (Risk: LOW/MED/HIGH/CRITICAL)  │
     │  - Evaluates statistical anomaly score & isolates nominal baselines               │
     └─────────────────────────────────────────┬─────────────────────────────────────────┘
                                               │ (Triggers RCA when Risk >= MEDIUM)
                                               ▼
     ┌───────────────────────────────────────────────────────────────────────────────────┐
     │  AGENT 2: ROOT CAUSE ANALYSIS AGENT (TF-IDF Vector Space + Incident Retrieval)    │
     │  - Cosine similarity query against historical incident knowledge base             │
     │  - Synthesizes ranked root causes, telemetry evidence & contradictory signals     │
     └─────────────────────────────────────────┬─────────────────────────────────────────┘
                                               │
                                               ▼
     ┌───────────────────────────────────────────────────────────────────────────────────┐
     │  AGENT 3: DEPENDENCY INTELLIGENCE AGENT (NetworkX Directed Microservice Graph)    │
     │  - Calculates PageRank, betweenness centrality, and cascading failure paths       │
     │  - Computes transparent 0-100 Blast Radius Index & dependency recovery order      │
     └─────────────────────────────────────────┬─────────────────────────────────────────┘
                                               │
                                               ▼
     ┌───────────────────────────────────────────────────────────────────────────────────┐
     │  AGENT 4: AUTONOMOUS RECOVERY AGENT (Safety Guard + Sandboxed Execution)          │
     │  - Maps diagnosed root cause to allowlisted remediation policy                    │
     │  - Validates safety invariants & operator approval gates                          │
     │  - Executes inside sandboxed infrastructure adapter, verifies health & rollbacks  │
     └───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🤖 The Four AI Agents

### Agent 1: Predictive Failure Agent
* **Role:** Early warning telemetry radar & anomaly detector.
* **Architecture:** Ensemble of **Random Forest Classifier** (100 estimators, max depth 12, balanced class weighting) + **Isolation Forest** (nominal baseline isolation).
* **Dataset:** 25,000 chronological microservice telemetry records across 4 interconnected services (`order-service`, `payment-service`, `inventory-service`, `notification-service`).
* **Split Strategy:** 80% Train / 20% Test strictly chronological split to prevent temporal data leakage.
* **Horizon:** Evaluates impending failure risk across a **30-minute advance window**.
* **Verified Performance:**
  * **F1-Score:** `0.9526`
  * **ROC-AUC:** `0.9949`
  * **Precision:** `0.9909`
  * **Recall:** `0.9171`
  * **Accuracy:** `96.52%`
  * **PR-AUC:** `0.9924`
* **Artifacts:** `models/agent_1/random_forest.joblib`, `models/agent_1/isolation_forest.joblib`, `models/agent_1/metadata.json`

### Agent 2: Root Cause Analysis (RCA) Agent
* **Role:** Incident retrieval and diagnostic synthesizer.
* **Architecture:** **TF-IDF N-Gram Vectorizer** + **Cosine Similarity Search** + Multi-Class Incident Classifier.
* **Knowledge Base:** 10 verified failure classes (CPU saturation, memory leak/OOM, thread pool exhaustion, DB connection leak, network packet loss, storage exhaustion, downstream timeout).
* **Capabilities:**
  * Ranks top-5 matching historical incidents with exact similarity percentages.
  * Formulates structured diagnostic reports with supporting telemetry evidence.
  * Isolates contradictory signals to eliminate false positives.
  * Generates actionable investigation runbook recommendations.
* **Artifacts:** `models/agent_2/tfidf_vectorizer.joblib`, `models/agent_2/historical_vectors.joblib`, `models/agent_2/indexed_incidents.joblib`

### Agent 3: Dependency Intelligence Agent
* **Role:** Graph topology intelligence, cascading path analysis & blast radius mapping.
* **Architecture:** **NetworkX Directed Graph Engine** (`nx.DiGraph`).
* **Topology:** 5 microservice nodes (`SVC-01-USER`, `SVC-02-ORDER`, `SVC-03-INVENTORY`, `SVC-04-PAYMENT`, `SVC-05-NOTIFICATION`), 4 directed dependency edges.
* **Graph Analytics:**
  * **Centrality Metrics:** PageRank ($\alpha=0.85$), betweenness centrality, degree centrality.
  * **Cycle Detection:** Verified DAG validation (`has_circular_dependencies: false`).
  * **Transparent Blast Radius (0–100 Index):** Evaluated based on affected ancestor callers, service criticality weights, graph centrality, and call-stack depth.
  * **Optimal Recovery Ordering:** Enforces downstream recovery before upstream callers to prevent immediate cascading relapse.
* **Artifacts:** `models/agent_3/dependency_graph.graphml`, `models/agent_3/graph_metadata.json`

### Agent 4: Autonomous Recovery Agent
* **Role:** Policy-gated automated remediation and health verification.
* **Architecture:** **Rule Engine + Random Forest Recovery Classifier** with Sandboxed Infrastructure Adapter.
* **7 Allowlisted Policies:**
  1. `SCALE_REPLICAS`: Dynamic horizontal pod autoscaling under CPU/traffic surge.
  2. `RESTART_INSTANCE`: Graceful pod recycle with connection draining for OOM/memory leaks.
  3. `RECYCLE_STALE_CONNECTIONS`: DB connection pool flush and idle reap.
  4. `ENABLE_CIRCUIT_BREAKER`: Immediate latency shielding with degraded cache fallback.
  5. `SWITCH_HEALTHY_ENDPOINT`: Network failover to warm secondary AZ.
  6. `ROLLBACK_DEPLOYMENT`: Reversion to last known stable container revision.
  7. `PURGE_ALLOWLISTED_CACHE`: Reclaiming disk storage on approved paths.
* **Safety Invariants:**
  * Cryptographic SHA-256 audit hashing for every remediation execution.
  * Approval gates for disruptive operations (`is_disruptive: true`).
  * Bounded blast radius validation.
  * Automated rollback engine if synthetic `/health` checks fail post-execution.

---

## 🔄 10-Step Incident Orchestration Lifecycle

Every telemetry frame undergoes an audited 10-step lifecycle managed by `MultiAgentOrchestrator`:

1. **Telemetry Ingestion:** Receives metric frame (CPU, RAM, Disk, Latency, DB pool, Error rate).
2. **Early Prediction (Agent 1):** Random Forest evaluates 30-min failure risk; Isolation Forest computes anomaly score.
3. **Trigger Evaluation:** If Risk $\ge$ `MEDIUM` or `is_anomaly == True`, triggers the autonomous incident response pipeline.
4. **Root Cause Analysis (Agent 2):** Vectorizes anomaly signature, queries historical vector index, and ranks probable causes.
5. **Dependency Impact (Agent 3):** Analyzes dependency graph, computes Blast Radius (0–100), and traces cascading failure paths.
6. **Remediation Selection (Agent 4):** Maps root cause and blast radius to an allowlisted remediation policy.
7. **Safety & Approval Gate:** Verifies allowlist status, disruption level, and operator credentials.
8. **Sandboxed Remediation:** Simulates remediation inside the infrastructure adapter without endangering live hosts.
9. **Health Verification:** Measures before-and-after metrics, verifies probe response time, and triggers rollback if unhealthy.
10. **Cryptographic Ledger Audit:** Generates SHA-256 audit receipt and records complete lifecycle to persistent storage.

---

## 💻 Phase A: Host Performance & Safe Cache Cleaner

In addition to microservices resilience, Outlaw AI functions as a native desktop performance workstation:

* **Real-Time Host Monitor:** 5-second background sampling of CPU, RAM, Disk, and Top Processes via `psutil`.
* **Persistent SQLite Database:** Timestamped historical samples and alert records in `revive_metrics.db`.
* **Sustained-Threshold Alerts:** Identifies true anomalies (e.g. CPU $> 85\%$ for $> 15$ seconds) with plain-language explanations.
* **Guarded Cache Optimization Scanner:**
  * **Read-Only Inventory:** Scans safe temporary paths (System Temp, pip cache, npm cache, VS Code cache).
  * **Security Guardrails:** Strictly excludes `System32`, browser sessions, cookies, credentials, and active databases.
  * **User Approval Flow:** Dry-run preview, per-item checkbox selection, and guarded deletion.
  * **Post-Cleanup Verification:** Measures before and after disk space, logging an immutable audit record into SQLite.
* **CLI Utility:**
  * `python cli.py monitor`: Live terminal dashboard.
  * `python cli.py cache`: Command-line cache inventory and cleanup.

---

## 🎨 User Interface & Design Features

* **Design Aesthetic:** Linear-inspired cyber dark mode (`#030712`), frosted glass cards (`backdrop-blur-xl`), neon cyan (`#00e5ff`) and emerald (`#00ff88`) indicators.
* **Unified Navigation Structure:**
  * **Home:** Live workstation vitals, hero metrics, active agent cards, and kinetic telemetry marquee.
  * **My System:** Phase A desktop station with 3 interactive Recharts graphs (CPU, RAM, Disk), sustained alert timeline, active process list, and allowlist cache cleaner.
  * **Fix Issues (Failure Explorer):** Consolidated branching tree interface grouping all 7 failure scenarios under intuitive parent categories with 1-click safe remediation.
  * **Activity (Audit Ledger):** Immutable history of incident lifecycles, cache cleanup receipts, and cryptographic SHA-256 verification cards.
  * **Settings:** Autonomous healing policy toggles, sustained threshold configuration, allowlist paths, and audio preferences.
* **Cinematic Intro Splash (`IntroSplash.tsx`):**
  * Luminous **Cosmic Eclipse Portal Ring** video backdrop (`/eclipse_portal.mp4`).
  * **Glowing Neon Telemetry Wave Graph:** Curved SVG wave with glowing inflection nodes, vertical drop rays, and headline: *"With 4-Agent Autonomous Intelligence, Incident MTTR drops by 94%"*.
  * Interactive controls: Audio toggle, "Enter Platform" button, and keyboard navigation (`Esc` / `Space`).
* **Desktop Application Shell:** Electron desktop wrapper (`npm run desktop`) with native window controls, OS permission validation, and automatic background agent lifecycle management.

---

## 📡 Complete REST API Reference

The backend exposes a high-performance FastAPI server on `http://127.0.0.1:8000`:

### Multi-Agent Intelligence Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/agents/status` | Returns operational status, versions, and execution counts for all 4 agents. |
| `POST` | `/api/agents/predict` | Invokes **Agent 1** to evaluate 30-min failure risk and anomaly score. |
| `POST` | `/api/agents/diagnose` | Invokes **Agent 2** to query top historical incidents and classify root cause. |
| `GET` | `/api/agents/topology` | Invokes **Agent 3** to return graph nodes, edges, PageRank, and GraphML export. |
| `POST` | `/api/agents/topology/simulate` | Invokes **Agent 3** to simulate failure on a specific node and calculate blast radius. |
| `POST` | `/api/agents/recover` | Invokes **Agent 4** to recommend policy and execute sandboxed remediation. |
| `POST` | `/api/agents/orchestrate` | Executes the complete **10-step multi-agent incident lifecycle**. |
| `GET` | `/api/agents/evaluations` | Returns evaluated metrics (F1, ROC-AUC, confusion matrix, vocabulary, policies). |
| `GET` | `/api/agents/incidents` | Lists recent recorded incident lifecycles and audit trails. |
| `GET` | `/api/agents/incidents/{id}` | Retrieves full diagnostic, impact, and remediation details for an incident. |

### Host Workstation & Cache Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/metrics/current` | Returns latest host CPU, RAM, disk, process snapshot, and active alerts. |
| `GET` | `/api/metrics/history` | Returns last $N$ timestamped metric samples for the 3 trend charts. |
| `GET` | `/api/alerts` | Returns sustained-threshold alert timeline with plain-language explanations. |
| `GET` | `/api/cache/inventory` | Read-only scan of explicitly approved cache paths. |
| `POST` | `/api/cache/cleanup` | Executes guarded deletion with per-item approval and pre/post space verification. |
| `GET` | `/api/cleanup/audits` | Retrieves immutable audit receipts for all performed cleanups. |

*Interactive Swagger API documentation is available at `http://127.0.0.1:8000/docs`.*

---

## 📁 Repository Structure

```text
revive-project/
├── START.bat                          # One-Click launcher for backend and frontend
├── START_DESKTOP.bat                  # One-Click launcher for native Electron desktop app
├── STOP.bat                           # One-Click clean shutdown for all services
├── README.md                          # Master documentation & technical manual
│
├── revive-agent/                      # Python Multi-Agent Backend & Telemetry Engine
│   ├── api.py                         # FastAPI application with Phase A + Multi-Agent routes
│   ├── agent.py                       # psutil workstation telemetry collector
│   ├── cli.py                         # Terminal CLI monitor & cache cleaner
│   ├── database.py                    # SQLite schema, metric queries & cleanup audit ledger
│   ├── rules.py                       # Sustained-threshold rule evaluation engine
│   ├── cache_scanner.py               # Read-only cache inventory & guarded deletion logic
│   ├── train_all_agents.py            # Master ML training and evaluation script
│   ├── requirements.txt               # Python package dependencies
│   │
│   ├── agents/                        # Four AI Agent Implementations
│   │   ├── agent_1_predictive_failure.py       # Random Forest + Isolation Forest (30m horizon)
│   │   ├── agent_2_root_cause.py               # TF-IDF Vectorizer + Cosine Similarity RCA
│   │   ├── agent_3_dependency_intelligence.py  # NetworkX directed graph & blast radius
│   │   └── agent_4_autonomous_recovery.py      # Safety invariants & sandboxed remediation
│   │
│   ├── orchestration/                 # Multi-Agent Coordination Layer
│   │   ├── orchestrator.py            # Central 10-step incident lifecycle coordinator
│   │   ├── schemas.py                 # Pydantic schemas (Telemetry, Prediction, Diagnostic, etc.)
│   │   ├── agent_registry.py          # Operational metadata & execution tracker
│   │   └── incident_manager.py        # Persistent incident state & audit trail manager
│   │
│   ├── data/                          # Data & Canonical Topology Configurations
│   │   ├── generate_datasets.py       # Deterministic dataset generation script
│   │   ├── telemetry_dataset.csv      # 25,000 synthetic microservice telemetry records
│   │   ├── historical_incidents.csv   # 10 verified failure classes & historical resolutions
│   │   ├── recovery_history.csv       # 10 verified remediation execution records
│   │   └── dependency_config.json     # Microservice topology specification
│   │
│   ├── models/                        # Persisted Machine Learning Model Artifacts
│   │   ├── agent_1/                   # random_forest.joblib, isolation_forest.joblib, metadata.json
│   │   ├── agent_2/                   # tfidf_vectorizer.joblib, indexed_incidents.joblib, metadata.json
│   │   ├── agent_3/                   # dependency_graph.graphml, graph_metadata.json
│   │   └── agent_4/                   # recovery_classifier.joblib, metadata.json
│   │
│   └── tests/                         # Automated Unit & Integration Tests
│       └── test_agents.py             # 5 comprehensive multi-agent integration tests
│
└── revive-frontend/                   # React + TypeScript + Tailwind + Electron
    ├── src/
    │   ├── App.tsx                    # Master frontend orchestrator & tab routing
    │   ├── components/
    │   │   ├── HeaderNav.tsx          # Clean 5-tab navigation bar
    │   │   ├── IntroSplash.tsx        # Cosmic eclipse portal & glowing telemetry wave
    │   │   ├── DesktopDashboard.tsx   # Phase A 3-graph dashboard & cache cleaner
    │   │   ├── FailureExplorer.tsx    # Consolidated 7-scenario branching explorer
    │   │   ├── ServiceTopologyGraph.tsx # Interactive dependency graph & blast radius
    │   │   ├── SelfHealingSimulator.tsx # Visible self-healing step-by-step simulator
    │   │   ├── PerspectiveCardCarousel.tsx # 3D perspective architecture carousel
    │   │   └── AuditCertificate.tsx   # SHA-256 certificate modal
    │   ├── views/
    │   │   ├── HomeView.tsx           # Command center landing view
    │   │   ├── MySystemView.tsx       # Live host performance & cache inventory
    │   │   ├── ActivityView.tsx       # Incident timeline & audit ledger
    │   │   └── SettingsView.tsx       # Safety thresholds & auto-heal policies
    │   └── index.css                  # Cyber glassmorphic styles & animations
    ├── public/
    │   └── eclipse_portal.mp4         # High-resolution cosmic eclipse video
    ├── electron/
    │   ├── main.cjs                   # Electron lifecycle manager
    │   └── preload.cjs                # IPC bridge
    └── package.json                   # Dependencies (React, Lucide, Recharts, Three.js)
```

---

## ⚡ Quickstart & Installation

### Option 1: One-Click Windows Launch (Recommended)
Simply double-click **`START.bat`** in the root directory:
1. It automatically sets up the Python virtual environment and installs dependencies.
2. It verifies frontend packages.
3. It launches the Python FastAPI engine on `http://127.0.0.1:8000`.
4. It starts the Vite Command Center and opens `http://localhost:3000` in your default browser.

To safely shut down all services, double-click **`STOP.bat`**.

---

### Option 2: Native Desktop Window
Double-click **`START_DESKTOP.bat`** or run:
```bash
cd revive-frontend
npm run desktop
```
This launches Outlaw AI as a native desktop application powered by Electron.

---

### Option 3: Manual Step-by-Step Setup

#### 1. Backend Setup
```bash
# Navigate to agent directory
cd revive-agent

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Re-train all four agents:
python train_all_agents.py

# Run FastAPI server (port 8000):
python api.py
```

#### 2. Frontend Setup
```bash
# In a new terminal, navigate to frontend directory
cd revive-frontend

# Install dependencies
npm install

# Start Vite dev server (port 3000):
npm run dev

# Or build for production:
npm run build
```

---

## 🧪 Verification & Automated Testing

Outlaw AI includes a rigorous unit and integration test suite validating all four agents, the central orchestrator, and safety invariants:

```bash
revive-agent-venv\Scripts\python.exe revive-agent\tests\test_agents.py
```

**Test Execution Output:**
```text
Ran 5 tests in 3.049s

OK
  [✓] test_agent_1_nominal_and_anomaly: PASSED (Low risk on nominal, high risk + anomaly flag on degraded)
  [✓] test_agent_2_root_cause_retrieval: PASSED (Retrieves top historical matches with similarity scores)
  [✓] test_agent_3_dependency_graph: PASSED (Topology 5 nodes, 4 edges, PageRank & blast radius index)
  [✓] test_agent_4_safe_remediation: PASSED (Recommends allowlisted action, verifies health & metric drop)
  [✓] test_multi_agent_orchestrator_full_lifecycle: PASSED (Full 10-step incident lifecycle resolved)
```

**Frontend Build Verification:**
```bash
cd revive-frontend
npm run build
```
Outputs: `✓ 2115 modules transformed. dist/index.html, dist/assets/index.js (305 kB). ✓ built in 1m 50s with 0 errors.`

---

## 🛡️ Reliability Guarantees & Safety Policy

1. **Non-Destructive Workstation Operations:** Cache cleaning only targets explicitly allowlisted directories. System files, user profiles, browser credentials, and active application locks are strictly immune from modification.
2. **Pre-Execution Dry-Run:** Deletions and disruptive actions require human operator confirmation or explicit policy auto-approval.
3. **Sandboxed Infrastructure Adapter:** Microservice remediation actions execute in a controlled simulation harness with before-and-after metric verification.
4. **Cryptographic Auditability:** Every recovery action produces an immutable SHA-256 hash verifying the incident ID, action taken, duration, and approval authority.
5. **Fail-Safe Health Probes & Rollback:** If post-remediation health probes do not show latency $< 200\text{ms}$ and error rate $< 1\%$, the engine triggers an immediate rollback to the previous stable state.

---

## 📄 License
This project is licensed under the MIT License — see the LICENSE file for details.

>>>>>>> 4a42911 (feat: complete Outlaw AI autonomous infrastructure intelligence platform transformation)
