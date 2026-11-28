"""
Agent 3: Dependency Intelligence Agent
Understands infrastructure microservice dependencies, cycle detection,
cascading failure propagation paths, centrality metrics, and transparent blast radius scoring.
Technology: NetworkX Directed Graph Intelligence.
"""

import os
import json
import networkx as nx
from typing import Dict, Any, List, Optional
from datetime import datetime
from orchestration.schemas import ImpactReport, DiagnosticReport, PredictionReport

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "models", "agent_3")
DATA_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(MODEL_DIR, exist_ok=True)

class DependencyIntelligenceAgent:
    def __init__(self):
        self.agent_id = "agent-3-dependency-intelligence"
        self.version = "2.4.0"
        self.graph: nx.DiGraph = nx.DiGraph()
        self.config: Dict[str, Any] = {}
        self.metadata: Dict[str, Any] = {}
        self.build_graph()

    def build_graph(self, config_path: Optional[str] = None):
        if config_path is None:
            config_path = os.path.join(DATA_DIR, "dependency_config.json")
            
        if not os.path.exists(config_path):
            raise FileNotFoundError(f"Dependency config not found at {config_path}")
            
        with open(config_path, "r") as f:
            self.config = json.load(f)
            
        G = nx.DiGraph()
        
        # Add nodes with metadata
        for svc in self.config.get("services", []):
            G.add_node(
                svc["id"],
                name=svc["name"],
                tier=svc.get("tier", "service"),
                criticality=float(svc.get("criticality", 0.5)),
                port=int(svc.get("port", 8000))
            )
            
        # Add edges: edge from consumer -> dependency (caller depends on provider)
        for edge in self.config.get("edges", []):
            G.add_edge(
                edge["source"],
                edge["target"],
                type=edge.get("type", "HTTP_REST"),
                sync=bool(edge.get("sync", True))
            )
            
        self.graph = G
        
        # Centrality metrics
        pr = nx.pagerank(G, alpha=0.85)
        betweenness = nx.betweenness_centrality(G)
        degree = nx.degree_centrality(G)
        
        has_cycles = not nx.is_directed_acyclic_graph(G)
        cycles = list(nx.simple_cycles(G)) if has_cycles else []
        
        self.metadata = {
            "agent_id": self.agent_id,
            "version": self.version,
            "node_count": G.number_of_nodes(),
            "edge_count": G.number_of_edges(),
            "has_circular_dependencies": has_cycles,
            "cycles": cycles,
            "pagerank": {k: round(v, 4) for k, v in pr.items()},
            "betweenness_centrality": {k: round(v, 4) for k, v in betweenness.items()},
            "degree_centrality": {k: round(v, 4) for k, v in degree.items()},
            "nodes": [
                {
                    "id": n,
                    "name": G.nodes[n].get("name", n),
                    "tier": G.nodes[n].get("tier", "service"),
                    "criticality": G.nodes[n].get("criticality", 0.5),
                    "port": G.nodes[n].get("port", 8000),
                    "in_degree": G.in_degree(n),
                    "out_degree": G.out_degree(n),
                    "pagerank": round(pr.get(n, 0.0), 4)
                }
                for n in G.nodes
            ],
            "edges": [
                {
                    "source": u,
                    "target": v,
                    "type": G.edges[u, v].get("type", "HTTP_REST"),
                    "sync": G.edges[u, v].get("sync", True)
                }
                for u, v in G.edges
            ],
            "last_built": datetime.utcnow().isoformat(),
        }
        
        # Export GraphML artifact
        graphml_path = os.path.join(MODEL_DIR, "dependency_graph.graphml")
        nx.write_graphml(G, graphml_path)
        with open(os.path.join(MODEL_DIR, "graph_metadata.json"), "w") as f:
            json.dump(self.metadata, f, indent=2)
            
        print(f"[{self.agent_id}] Built dependency graph with {G.number_of_nodes()} nodes, {G.number_of_edges()} edges. Exported to GraphML.")
        return self.metadata

    def get_topology_summary(self) -> Dict[str, Any]:
        if not self.metadata or "total_nodes" not in self.metadata:
            self.build_graph()
        return self.metadata

    def analyze_impact(self, failing_service_id: str, cascade_depth: int = 3) -> ImpactReport:
        return self.analyze(failing_service_id)

    def analyze(
        self,
        failing_service_id: str,
        diagnosis: Optional[DiagnosticReport] = None,
        prediction: Optional[PredictionReport] = None
    ) -> ImpactReport:
        if self.graph.number_of_nodes() == 0:
            self.build_graph()
            
        G = self.graph
        exec_id = (
            diagnosis.execution_id if diagnosis
            else (prediction.execution_id if prediction else "EXEC-STANDALONE")
        )
        
        target = failing_service_id
        if target not in G:
            # Case-insensitive substring matching for human-friendly service names
            matched = [n for n in G.nodes if target.lower() in n.lower() or n.lower() in target.lower()]
            target = matched[0] if matched else list(G.nodes)[0]
            
        # Downstream callers affected by this service:
        # In our graph, if A -> B (A calls B), when B fails, A is directly impacted!
        # Thus, incoming edges to B are callers of B.
        callers = list(G.predecessors(target))
        
        # Find all ancestor callers using reverse BFS
        rev_G = G.reverse(copy=True)
        ancestor_callers = list(nx.descendants(rev_G, target))
        
        directly_affected = callers
        indirectly_affected = [a for a in ancestor_callers if a not in callers and a != target]
        
        # Cascading failure paths
        cascading_paths = []
        for caller in ancestor_callers:
            try:
                for path in nx.all_simple_paths(rev_G, source=target, target=caller, cutoff=4):
                    cascading_paths.append(list(reversed(path)))
            except nx.NetworkXNoPath:
                pass
                
        # Calculate transparent Blast Radius (0-100 Impact Index)
        # Factors:
        # 1. Total affected services count (weight 40)
        # 2. Criticality of failing service + affected services (weight 30)
        # 3. Centrality / graph connectivity (weight 20)
        # 4. Synchronous call depth (weight 10)
        total_affected_count = len(directly_affected) + len(indirectly_affected)
        node_crit = float(G.nodes[target].get("criticality", 0.5))
        
        affected_crit_sum = sum(
            float(G.nodes[n].get("criticality", 0.5))
            for n in ancestor_callers
        )
        
        pr_score = float(self.metadata.get("pagerank", {}).get(target, 0.2))
        
        count_factor = min(40.0, (total_affected_count / max(1, G.number_of_nodes())) * 40.0)
        crit_factor = min(30.0, ((node_crit + affected_crit_sum) / 2.0) * 30.0)
        centrality_factor = min(20.0, (pr_score * 4.0) * 20.0)
        path_factor = min(10.0, len(cascading_paths) * 2.5)
        
        blast_radius = round(min(100.0, max(5.0, count_factor + crit_factor + centrality_factor + path_factor)), 1)
        
        # Optimal Dependency Recovery Ordering:
        # Downstream dependencies must be recovered BEFORE upstream callers to avoid immediate cascading failure relapse!
        # Order: target failing service -> direct callers -> indirect callers
        recovery_ordering = [target] + callers + [s for s in indirectly_affected if s not in callers]
        
        return ImpactReport(
            execution_id=exec_id,
            root_service_id=target,
            blast_radius_index=blast_radius,
            directly_affected_services=directly_affected,
            indirectly_affected_services=indirectly_affected,
            cascading_failure_paths=cascading_paths,
            has_circular_dependencies=bool(self.metadata.get("has_circular_dependencies", False)),
            service_centrality_ranks=self.metadata.get("pagerank", {}),
            proposed_recovery_ordering=recovery_ordering,
            graph_metrics={
                "total_nodes": G.number_of_nodes(),
                "total_edges": G.number_of_edges(),
                "in_degree": G.in_degree(target),
                "out_degree": G.out_degree(target),
                "betweenness": self.metadata.get("betweenness_centrality", {}).get(target, 0.0),
            }
        )
