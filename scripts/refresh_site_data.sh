#!/usr/bin/env bash
# One-command refresh for NSHkr.com data:
# 1. Syncs public GitHub repositories into data/repos.yml
# 2. Builds data/frontpage.json (domains, stats, and chronological field log)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

bash "$SCRIPT_DIR/sync_repos_to_hugo.sh" "$@"
python3 "$SCRIPT_DIR/build_frontpage_data.py"
python3 "$SCRIPT_DIR/build_agent_docs.py"
