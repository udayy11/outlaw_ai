from typing import List, Dict, Any, Optional
from datetime import datetime

class SustainedRulesEngine:
    def __init__(self, sustained_window: int = 3):
        # sustained_window = number of consecutive samples (e.g., 3 samples = 15s)
        self.sustained_window = sustained_window
        self.recent_samples: List[Dict[str, Any]] = []
        self.last_alerts: Dict[str, float] = {}  # cooldown tracker

    def add_sample(self, sample: Dict[str, Any]) -> List[Dict[str, Any]]:
        self.recent_samples.append(sample)
        if len(self.recent_samples) > 20:
            self.recent_samples.pop(0)

        triggered_alerts = []

        if len(self.recent_samples) >= self.sustained_window:
            window = self.recent_samples[-self.sustained_window:]
            
            # Rule 1: Sustained CPU Saturation
            cpu_alert = self._check_sustained_cpu(window)
            if cpu_alert:
                triggered_alerts.append(cpu_alert)

            # Rule 2: Sustained RAM Saturation
            ram_alert = self._check_sustained_ram(window)
            if ram_alert:
                triggered_alerts.append(ram_alert)

            # Rule 3: Disk Space Pressure
            disk_alert = self._check_disk_pressure(window[-1])
            if disk_alert:
                triggered_alerts.append(disk_alert)

            # Rule 4: Process Runaway Saturation
            process_alert = self._check_process_runaway(window)
            if process_alert:
                triggered_alerts.append(process_alert)

        return triggered_alerts

    def _check_sustained_cpu(self, window: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        threshold = 75.0
        if all(s["cpu_percent"] >= threshold for s in window):
            avg_cpu = round(sum(s["cpu_percent"] for s in window) / len(window), 1)
            duration_s = len(window) * 5
            
            latest_procs = window[-1].get("top_processes", [])
            top_culprit = latest_procs[0] if latest_procs else {"name": "Unknown", "pid": 0, "cpu": 0}

            return {
                "rule_name": "SUSTAINED_CPU_SATURATION",
                "severity": "WARNING" if avg_cpu < 90 else "CRITICAL",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "symptom": f"Host CPU averaged {avg_cpu}% for {duration_s} consecutive seconds (Threshold: {threshold}%)",
                "explanation": (
                    f"Sustained CPU saturation observed: The system's processing cores have been under heavy load "
                    f"({avg_cpu}%) across the last {duration_s} seconds. This can lead to thread starvation, UI freezing, "
                    f"and increased API latency. The primary consumer is '{top_culprit.get('name')}' (PID: {top_culprit.get('pid')}) "
                    f"utilizing {top_culprit.get('cpu')}% CPU."
                ),
                "evidence": [
                    f"Sampled CPU readings: {[s['cpu_percent'] for s in window]}",
                    f"Top active task: {top_culprit.get('name')} (PID: {top_culprit.get('pid')}) at {top_culprit.get('cpu')}%",
                    f"Evaluation duration: {duration_s} seconds (3 consecutive samples)"
                ]
            }
        return None

    def _check_sustained_ram(self, window: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        threshold = 85.0
        if all(s["memory_percent"] >= threshold for s in window):
            avg_ram = round(sum(s["memory_percent"] for s in window) / len(window), 1)
            latest = window[-1]
            used_gb = latest["memory_used_gb"]
            total_gb = latest["memory_total_gb"]
            duration_s = len(window) * 5

            top_proc = latest.get("top_processes", [{}])[0]

            return {
                "rule_name": "SUSTAINED_RAM_PRESSURE",
                "severity": "WARNING" if avg_ram < 92 else "CRITICAL",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "symptom": f"Host Memory usage sustained at {avg_ram}% ({used_gb} GB / {total_gb} GB) for {duration_s}s",
                "explanation": (
                    f"High memory saturation detected: Host physical RAM utilization has remained above {threshold}% "
                    f"for {duration_s} seconds, with {used_gb} GB in use out of {total_gb} GB. If memory demands continue, "
                    f"the operating system may invoke memory swapping, significantly degrading responsiveness or triggering OOM termination."
                ),
                "evidence": [
                    f"Memory percentage window: {[s['memory_percent'] for s in window]}",
                    f"Highest RAM consumer: {top_proc.get('name')} consuming {top_proc.get('memory_mb')} MB",
                    f"Available free memory: {round(total_gb - used_gb, 2)} GB"
                ]
            }
        return None

    def _check_disk_pressure(self, sample: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        # Disk pressure alert if used > 85% or free < 25GB
        free_gb = round(sample["disk_total_gb"] - sample["disk_used_gb"], 1)
        if sample["disk_percent"] >= 85.0 or free_gb < 25.0:
            return {
                "rule_name": "DISK_CAPACITY_PRESSURE",
                "severity": "WARNING",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "symptom": f"Primary drive storage capacity reached {sample['disk_percent']}% ({free_gb} GB free)",
                "explanation": (
                    f"Low disk headroom warning: Primary storage volume is {sample['disk_percent']}% full with only "
                    f"{free_gb} GB remaining. Operating systems require at least 15-20 GB free for paging, update staging, "
                    f"and write buffering. Check the Safe Cache Inspector to preview reclaimable allowlisted temporary files."
                ),
                "evidence": [
                    f"Total storage: {sample['disk_total_gb']} GB",
                    f"Used storage: {sample['disk_used_gb']} GB",
                    f"Remaining headroom: {free_gb} GB"
                ]
            }
        return None

    def _check_process_runaway(self, window: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        threshold = 60.0
        latest_procs = window[-1].get("top_processes", [])
        for proc in latest_procs[:3]:
            if proc.get("cpu", 0) >= threshold and proc.get("name") not in ["System Idle Process", "revive-agent"]:
                return {
                    "rule_name": "PROCESS_CPU_SPIKE",
                    "severity": "INFO",
                    "timestamp": datetime.utcnow().isoformat() + "Z",
                    "symptom": f"Process '{proc.get('name')}' (PID: {proc.get('pid')}) consuming {proc.get('cpu')}% CPU",
                    "explanation": (
                        f"Isolated process spike: Process '{proc.get('name')}' is commanding {proc.get('cpu')}% CPU. "
                        f"Outlaw AI policy does not automatically terminate user processes. Review the process if it continues to monopolize cores."
                    ),
                    "evidence": [
                        f"Process Name: {proc.get('name')}",
                        f"Process PID: {proc.get('pid')}",
                        f"Measured CPU %: {proc.get('cpu')}%",
                        f"Memory consumption: {proc.get('memory_mb')} MB"
                    ]
                }
        return None

