import time
import os
import psutil
from datetime import datetime
from typing import Dict, Any, List
import database
from rules import SustainedRulesEngine

class HostTelemetryAgent:
    def __init__(self, interval_seconds: int = 5):
        self.interval = interval_seconds
        self.rules_engine = SustainedRulesEngine(sustained_window=3)
        self.is_running = False

    def collect_sample(self) -> Dict[str, Any]:
        """Collects host resource metrics using psutil."""
        # CPU
        cpu_percent = psutil.cpu_percent(interval=None)

        # Virtual Memory (RAM)
        mem = psutil.virtual_memory()
        mem_used_gb = round(mem.used / (1024 ** 3), 2)
        mem_total_gb = round(mem.total / (1024 ** 3), 2)
        mem_percent = mem.percent

        # Primary Storage Disk (C: on Windows, / on Unix)
        disk_path = "C:\\" if os.name == "nt" else "/"
        try:
            disk = psutil.disk_usage(disk_path)
            disk_used_gb = round(disk.used / (1024 ** 3), 2)
            disk_total_gb = round(disk.total / (1024 ** 3), 2)
            disk_percent = disk.percent
        except Exception:
            disk_used_gb, disk_total_gb, disk_percent = 0.0, 0.0, 0.0

        # Top 5 Resource-Consuming Processes
        top_procs = self.get_top_processes(limit=5)

        sample = {
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "cpu_percent": cpu_percent,
            "memory_used_gb": mem_used_gb,
            "memory_total_gb": mem_total_gb,
            "memory_percent": mem_percent,
            "disk_used_gb": disk_used_gb,
            "disk_total_gb": disk_total_gb,
            "disk_percent": disk_percent,
            "top_processes": top_procs
        }

        # Store in SQLite
        database.insert_telemetry_sample(sample)

        # Evaluate sustained-threshold rules
        alerts = self.rules_engine.add_sample(sample)
        for alert in alerts:
            database.insert_alert(alert)

        return sample

    def get_top_processes(self, limit: int = 5) -> List[Dict[str, Any]]:
        procs = []
        for p in psutil.process_iter(['pid', 'name', 'cpu_percent', 'memory_info']):
            try:
                info = p.info
                # memory in MB
                mem_mb = round((info['memory_info'].rss if info['memory_info'] else 0) / (1024 * 1024), 1)
                cpu_p = info.get('cpu_percent') or 0.0
                procs.append({
                    "pid": info['pid'],
                    "name": info['name'] or "unknown",
                    "cpu": cpu_p,
                    "memory_mb": mem_mb
                })
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                continue

        # Sort by CPU usage, then by memory
        procs.sort(key=lambda x: (x["cpu"], x["memory_mb"]), reverse=True)
        return procs[:limit]

    def run_loop(self):
        self.is_running = True
        print(f"[Outlaw AI Agent] Started host telemetry collector (Interval: {self.interval}s)")
        print(f"[Outlaw AI Agent] Writing samples to SQLite: {database.DB_PATH}")
        try:
            while self.is_running:
                sample = self.collect_sample()
                time.sleep(self.interval)
        except KeyboardInterrupt:
            print("\n[Outlaw AI Agent] Stopped.")
            self.is_running = False

if __name__ == "__main__":
    agent = HostTelemetryAgent(interval_seconds=5)
    agent.run_loop()

