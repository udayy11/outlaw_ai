export type ServiceStatus = 'healthy' | 'degraded' | 'failing' | 'recovering';

export interface Microservice {
  id: string;
  name: string;
  role: string;
  status: ServiceStatus;
  latencyMs: number;
  errorRatePercent: number;
  cpuPercent: number;
  memoryMb: number;
  healthyReplicas: number;
  totalReplicas: number;
  dependencies: string[];
}

export interface DeviceTelemetry {
  cpuUsagePercent: number;
  memoryUsedGb: number;
  memoryTotalGb: number;
  diskUsedGb: number;
  diskTotalGb: number;
  topProcesses: { name: string; pid: number; cpu: number; memory: number }[];
  cacheReclaimableMb: number;
  systemUptimeHours: number;
}

export type CacheCategory = 'safe' | 'review_required' | 'protected';

export interface CacheItem {
  id: string;
  path: string;
  category: CacheCategory;
  sizeMb: number;
  fileCount: number;
  lastModified: string;
  description: string;
  selected?: boolean;
}

export interface FailureScenario {
  id: number;
  name: string;
  target: 'Payment' | 'Order' | 'Inventory' | 'Host Device';
  triggerType: 'latency' | '500_spike' | 'crash' | 'cpu_overload' | 'memory_leak' | 'network_timeout' | 'traffic_spike';
  description: string;
  symptoms: string[];
  expectedDetection: string;
  blastRadius: string[];
  recommendedAction: string;
  allowlistedActionId: string;
  verificationCheck: string;
}

export interface IncidentRecord {
  id: string;
  timestamp: string;
  scenarioName: string;
  targetService: string;
  detectedAnomaly: string;
  confidenceScore: number;
  evidence: string[];
  proposedAction: string;
  approvedBy: string;
  status: 'Detected' | 'Simulating' | 'Awaiting Approval' | 'Executing' | 'Verified Healthy' | 'Rolled Back';
  metricsBefore: { latency: number; errorRate: number };
  metricsAfter?: { latency: number; errorRate: number };
  auditHash: string;
}

export interface WhatIfPrediction {
  targetService: string;
  failureType: string;
  cascadeProbability: number;
  affectedDependents: { service: string; riskScore: number; impact: string }[];
  estimatedTotalRevenueRisk: string;
  recommendedPreemptiveAction: string;
}
