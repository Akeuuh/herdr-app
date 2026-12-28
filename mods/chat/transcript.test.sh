#!/bin/sh
# Run: sh mods/chat/transcript.test.sh
fixture() { cat <<'JSONL'
cut line"}
{"type":"user","uuid":"m","isMeta":true,"message":{"content":"hidden"}}
{"type":"user","uuid":"c","message":{"content":"<command-name>/clear</command-name>"}}
{"type":"user","uuid":"n","origin":{"kind":"task-notification"},"message":{"content":"hidden"}}
{"type":"user","uuid":"i","message":{"content":[{"type":"text","text":"[Request interrupted by user]"}]}}
{"type":"user","uuid":"u1","origin":{"kind":"human"},"message":{"content":"hello"}}
{"type":"assistant","uuid":"a1","message":{"content":[{"type":"thinking","thinking":""}]}}
{"type":"assistant","uuid":"a2","message":{"content":[{"type":"tool_use","id":"t1","name":"Bash","input":{"command":"ls","description":"List"}}]}}
{"type":"user","uuid":"r1","message":{"content":[{"type":"tool_result","tool_use_id":"t1","is_error":true,"content":"boom"}]}}
{"type":"assistant","uuid":"a3","message":{"content":[{"type":"tool_use","id":"t2","name":"Edit","input":{"file_path":"/x","old_string":"a","new_string":"b"}}]}}
{"type":"assistant","uuid":"a4","isSidechain":true,"message":{"content":[{"type":"text","text":"hidden"}]}}
{"type":"assistant","uuid":"a5","message":{"content":[{"type":"text","text":"done"}]}}
{"type":"attachment","uuid":"q1","attachment":{"type":"queued_command","commandMode":"prompt","prompt":"next"}}
JSONL
}
out=$(fixture | jq -Rnc --arg stamp s -f "$(dirname "$0")/transcript.jq")
want='{"stamp":"s","items":[{"id":"u1","kind":"user","text":"hello"},{"id":"t1","kind":"tools","tools":[{"id":"t1","name":"Bash","label":"List","detail":"ls","lang":"bash","error":true,"output":"boom"},{"id":"t2","name":"Edit","label":"/x","detail":"- a\n+ b","lang":"diff"}]},{"id":"a5","kind":"agent","text":"done"},{"id":"q1","kind":"user","text":"next"}]}'
[ "$out" = "$want" ] && echo ok || { echo "want $want"; echo "got  $out"; exit 1; }
