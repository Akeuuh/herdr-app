#!/bin/sh
# transcript.sh <terminal> [stamp]: the Claude Code conversation running in a
# terminal, as {stamp, items}. Prints nothing when the stamp still matches.
command -v jq >/dev/null || { echo "The chat mod needs jq: https://jqlang.org" >&2; exit 1; }

pid=$(hc get "$1" --json | jq -r '.foreground.pid // empty')
[ -n "$pid" ] || { echo "No program is running in this terminal." >&2; exit 1; }

for session in "$HOME"/.claude*/sessions/"$pid".json; do
  [ -f "$session" ] && break
done
[ -f "$session" ] || { echo "No Claude Code session in this terminal." >&2; exit 1; }

id=$(jq -r .sessionId "$session")
for file in "${session%/sessions/*}"/projects/*/"$id".jsonl; do
  [ -f "$file" ] && break
done
[ -f "$file" ] || file=/dev/null

stamp="$id:$(wc -c < "$file" | tr -d ' ')"
[ "$stamp" = "${2:-}" ] && exit 0

# shortcut: only the last 2000 message lines are read, page backwards if older ones are missed.
LC_ALL=C grep -E '"type":"(user|assistant|attachment)"' "$file" | tail -n 2000 | jq -Rnc --arg stamp "$stamp" -f "$(dirname "$0")/transcript.jq"
