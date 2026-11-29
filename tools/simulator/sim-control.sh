#!/usr/bin/env bash
set -e
SIM_DIR="/opt/kelana/tools/simulator"
PID_FILE="/tmp/kelana-simulator.pid"
SCEN_FILE="/tmp/kelana-active-scenario.txt"
LOG_FILE="/tmp/kelana-simulator.log"

is_running() {
  if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE" 2>/dev/null)" 2>/dev/null; then
    return 0
  fi
  pgrep -f "$SIM_DIR/(index|sim|simulator|main|app)\.(js|py)" >/dev/null 2>&1
}

CMD="${1:-status}"
SCENARIO_ID="${2:-s4_skala_surabaya}"

case "$CMD" in
  status)
    CUR_SCEN=$(cat "$SCEN_FILE" 2>/dev/null || echo "")
    if is_running; then
      echo '{"ok":true,"running":true,"scenario":"'"$CUR_SCEN"'"}'
    else
      echo '{"ok":true,"running":false,"scenario":""}'
    fi
    ;;
  start)
    if is_running; then
      [ -f "$PID_FILE" ] && kill "$(cat "$PID_FILE" 2>/dev/null)" 2>/dev/null || true
      pkill -f "$SIM_DIR/(index|sim|simulator|main|app)\.(js|py)" 2>/dev/null || true
      sleep 0.3
    fi
    cd "$SIM_DIR"
    ENTRY=$(ls index.js simulator.js sim.js app.js main.py simulator.py 2>/dev/null | head -n1)
    if [ -z "$ENTRY" ]; then
      echo '{"ok":false,"error":"File simulator tidak ditemukan"}'
      exit 1
    fi
    echo "$SCENARIO_ID" > "$SCEN_FILE"
    if [[ "$ENTRY" == *.py ]]; then
      SCENARIO="$SCENARIO_ID" nohup python3 "$SIM_DIR/$ENTRY" --scenario "$SCENARIO_ID" >"$LOG_FILE" 2>&1 &
    else
      SCENARIO="$SCENARIO_ID" nohup node "$SIM_DIR/$ENTRY" --scenario "$SCENARIO_ID" >"$LOG_FILE" 2>&1 &
    fi
    echo $! > "$PID_FILE"
    sleep 0.4
    echo '{"ok":true,"running":true,"scenario":"'"$SCENARIO_ID"'"}'
    ;;
  stop)
    [ -f "$PID_FILE" ] && kill "$(cat "$PID_FILE" 2>/dev/null)" 2>/dev/null || true
    rm -f "$PID_FILE" "$SCEN_FILE"
    pkill -f "$SIM_DIR/(index|sim|simulator|main|app)\.(js|py)" 2>/dev/null || true
    sleep 0.3
    echo '{"ok":true,"running":false,"scenario":""}'
    ;;
  *)
    echo '{"ok":false,"error":"Perintah tidak dikenal"}'
    exit 1
    ;;
esac
