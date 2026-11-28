import time
import sys
import os
import argparse
from datetime import datetime
from agent import HostTelemetryAgent
import database
import cache_scanner

def format_bar(percent: float, length: int = 24) -> str:
    filled = int(round(length * percent / 100))
    bar = "█" * filled + "░" * (length - filled)
    return bar

def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')

def run_monitor(interval: int = 5):
    agent = HostTelemetryAgent(interval_seconds=interval)
    print(f"Starting Outlaw AI Desktop CLI Monitor (every {interval}s)... Press Ctrl+C to exit.\n")
    time.sleep(1)

    try:
        sample_count = 0
        while True:
            sample = agent.collect_sample()
            sample_count += 1
            clear_screen()

            ts = sample["timestamp"].replace("T", " ").replace("Z", " UTC")
            print("=" * 72)
            print(f"  ⚡ Outlaw AI HOST TELEMETRY MONITOR — SAMPLE #{sample_count}")
            print(f"  Timestamp: {ts} | Target: Workstation Local Host")
            print("=" * 72)

            # CPU Gauge
            cpu = sample["cpu_percent"]
            cpu_bar = format_bar(cpu)
            print(f"  CPU Usage : [{cpu_bar}] {cpu:5.1f}%")

            # RAM Gauge
            ram = sample["memory_percent"]
            ram_bar = format_bar(ram)
            print(f"  RAM Usage : [{ram_bar}] {ram:5.1f}%  ({sample['memory_used_gb']:.1f} / {sample['memory_total_gb']:.1f} GB)")

            # Disk Gauge
            disk = sample["disk_percent"]
            disk_bar = format_bar(disk)
            print(f"  Disk C:   : [{disk_bar}] {disk:5.1f}%  ({sample['disk_used_gb']:.1f} / {sample['disk_total_gb']:.1f} GB)")

            print("-" * 72)
            print("  TOP RESOURCE CONSUMING PROCESSES (psutil):")
            print(f"  {'PID':<8} {'PROCESS NAME':<26} {'CPU %':<10} {'RAM (MB)':<12}")
            print("  " + "-" * 56)

            for p in sample["top_processes"][:5]:
                print(f"  {p['pid']:<8} {p['name'][:24]:<26} {p['cpu']:<10.1f} {p['memory_mb']:<12.1f}")

            # Check recent alerts
            alerts = database.get_alerts(limit=2)
            if alerts:
                print("-" * 72)
                print("  ACTIVE SUSTAINED THRESHOLD ALERTS:")
                for al in alerts:
                    print(f"  [{al['severity']}] {al['rule_name']}: {al['symptom']}")
                    print(f"  Reason: {al['explanation'][:80]}...")

            print("=" * 72)
            print(f"  [SQLite: {database.DB_PATH}] (Next check in {interval}s)")
            time.sleep(interval)

    except KeyboardInterrupt:
        print("\n[Outlaw AI CLI] Monitor stopped by user.")

def run_cache_cli(dry_run: bool = True):
    print("=" * 72)
    print("  📁 Outlaw AI ALLOWLIST CACHE INVENTORY (Section 4 Compliance)")
    print("=" * 72)
    inventory = cache_scanner.get_inventory()
    total_bytes = sum(i["size_bytes"] for i in inventory)
    total_files = sum(i["file_count"] for i in inventory)

    for item in inventory:
        cat_badge = f"[{item['category'].upper()}]"
        print(f"  {cat_badge:<18} {item['size_mb']:>8.1f} MB  ({item['file_count']} files)  {item['path']}")
        print(f"  {'':<18} Description: {item['description']}")
        print()

    print("-" * 72)
    print(f"  Total Cataloged Cache: {round(total_bytes / (1024*1024), 2)} MB ({total_files} files)")
    print(f"  Dry-Run Mode: {'ENABLED (Simulated)' if dry_run else 'DISABLED'}")
    print("=" * 72)

def main():
    parser = argparse.ArgumentParser(description="Outlaw AI Host Performance CLI")
    subparsers = parser.add_subparsers(dest="command")

    # Monitor command
    mon_parser = subparsers.add_parser("monitor", help="Start real-time 5s telemetry loop")
    mon_parser.add_argument("--interval", type=int, default=5, help="Sampling interval in seconds")

    # Cache command
    cache_parser = subparsers.add_parser("cache", help="Scan approved cache directories")
    cache_parser.add_argument("--clean", action="store_true", help="Execute cleanup")
    cache_parser.add_argument("--no-dry-run", action="store_true", help="Execute real deletion instead of dry run")

    # Alerts command
    subparsers.add_parser("alerts", help="Show sustained-threshold alert history")

    args = parser.parse_args()

    if args.command == "cache":
        run_cache_cli(dry_run=not args.no_dry_run)
    elif args.command == "alerts":
        alerts = database.get_alerts(limit=10)
        print(f"\nFound {len(alerts)} alert records in SQLite:\n")
        for al in alerts:
            print(f"[{al['timestamp']}] {al['severity']} - {al['rule_name']}")
            print(f"  Symptom: {al['symptom']}")
            print(f"  Explanation: {al['explanation']}\n")
    else:
        # Default action is to run the 5s monitor
        interval = getattr(args, "interval", 5) if hasattr(args, "interval") else 5
        run_monitor(interval=interval)

if __name__ == "__main__":
    main()

