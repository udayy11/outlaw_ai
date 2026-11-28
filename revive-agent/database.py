import sqlite3
import json
import os
from datetime import datetime
from typing import List, Dict, Any, Optional

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "revive_metrics.db")

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    # 1. Telemetry samples table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS telemetry_samples (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        cpu_percent REAL NOT NULL,
        memory_used_gb REAL NOT NULL,
        memory_total_gb REAL NOT NULL,
        memory_percent REAL NOT NULL,
        disk_used_gb REAL NOT NULL,
        disk_total_gb REAL NOT NULL,
        disk_percent REAL NOT NULL,
        top_processes_json TEXT NOT NULL
    )
    """)

    # 2. Alerts & sustained rule breaches
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        rule_name TEXT NOT NULL,
        severity TEXT NOT NULL,
        symptom TEXT NOT NULL,
        explanation TEXT NOT NULL,
        evidence_json TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE'
    )
    """)

    # 3. Cache Inventory (Read-only catalog for approved paths)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cache_inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        scan_timestamp TEXT NOT NULL,
        path TEXT NOT NULL,
        category TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        file_count INTEGER NOT NULL,
        last_modified TEXT NOT NULL,
        description TEXT NOT NULL
    )
    """)

    # 4. Guarded Cleanup Audit Log
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cleanup_audit (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        path TEXT NOT NULL,
        bytes_reclaimed INTEGER NOT NULL,
        dry_run INTEGER NOT NULL,
        approved_by TEXT NOT NULL,
        verification_status TEXT NOT NULL
    )
    """)

    conn.commit()
    conn.close()

def insert_telemetry_sample(sample: Dict[str, Any]) -> int:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO telemetry_samples (
        timestamp, cpu_percent, memory_used_gb, memory_total_gb, memory_percent,
        disk_used_gb, disk_total_gb, disk_percent, top_processes_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        sample["timestamp"],
        sample["cpu_percent"],
        sample["memory_used_gb"],
        sample["memory_total_gb"],
        sample["memory_percent"],
        sample["disk_used_gb"],
        sample["disk_total_gb"],
        sample["disk_percent"],
        json.dumps(sample["top_processes"])
    ))
    sample_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return sample_id

def get_recent_samples(limit: int = 60) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM telemetry_samples ORDER BY id DESC LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in reversed(rows):
        result.append({
            "id": r["id"],
            "timestamp": r["timestamp"],
            "cpu_percent": r["cpu_percent"],
            "memory_used_gb": r["memory_used_gb"],
            "memory_total_gb": r["memory_total_gb"],
            "memory_percent": r["memory_percent"],
            "disk_used_gb": r["disk_used_gb"],
            "disk_total_gb": r["disk_total_gb"],
            "disk_percent": r["disk_percent"],
            "top_processes": json.loads(r["top_processes_json"])
        })
    return result

def insert_alert(alert: Dict[str, Any]) -> int:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO alerts (
        timestamp, rule_name, severity, symptom, explanation, evidence_json, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        alert["timestamp"],
        alert["rule_name"],
        alert["severity"],
        alert["symptom"],
        alert["explanation"],
        json.dumps(alert.get("evidence", [])),
        alert.get("status", "ACTIVE")
    ))
    alert_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return alert_id

def get_alerts(limit: int = 50) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM alerts ORDER BY id DESC LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()

    result = []
    for r in rows:
        result.append({
            "id": r["id"],
            "timestamp": r["timestamp"],
            "rule_name": r["rule_name"],
            "severity": r["severity"],
            "symptom": r["symptom"],
            "explanation": r["explanation"],
            "evidence": json.loads(r["evidence_json"]),
            "status": r["status"]
        })
    return result

def log_cleanup(audit_entry: Dict[str, Any]):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO cleanup_audit (
        timestamp, path, bytes_reclaimed, dry_run, approved_by, verification_status
    ) VALUES (?, ?, ?, ?, ?, ?)
    """, (
        audit_entry["timestamp"],
        audit_entry["path"],
        audit_entry["bytes_reclaimed"],
        1 if audit_entry["dry_run"] else 0,
        audit_entry["approved_by"],
        audit_entry["verification_status"]
    ))
    conn.commit()
    conn.close()

def get_cleanup_audits(limit: int = 30) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT * FROM cleanup_audit ORDER BY id DESC LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

init_db()
