# Claude Code transcript lines -> {stamp, items}. Consecutive tool calls are
# grouped into one item.
# shortcut: lines are read in file order, follow parentUuid if rewound branches get in the way.

def clip: if length > 6000 then .[:6000] + "\n…" else . end;

def plain:
  if type == "string" then .
  else [.[]? | if .type == "text" then .text elif .type == "image" then "*[image]*" else empty end] | join("\n\n")
  end;

def from_person:
  (.isMeta or .isCompactSummary | not)
  and (.origin.kind // "human") == "human"
  and (.message.content | plain | test("^\\s*(<(command-|local-command-|bash-|task-notification)|\\[Request interrupted|$)") | not);

def tool:
  .input as $in
  | {
      id, name,
      label: ($in | .description // .file_path // .command // .pattern // .query // .skill // .url // "" | tostring | split("\n")[0] // "" | .[:200]),
      detail: (
        if $in.command then $in.command
        elif $in.old_string then
          ($in.old_string | split("\n") | map("- " + .)) + (($in.new_string // "") | split("\n") | map("+ " + .)) | join("\n")
        elif $in.content then $in.content | tostring
        else $in | tojson end | clip),
      lang: (if $in.command then "bash" elif $in.old_string then "diff" else "" end)
    };

reduce (inputs | fromjson? | select(type == "object" and (.isSidechain | not))) as $line ({items: [], results: {}};
  if $line.type == "user" then
    reduce ($line.message.content | if type == "array" then .[] else empty end | select(.type == "tool_result")) as $r (.;
      .results[$r.tool_use_id] = {error: ($r.is_error // false), output: ($r.content // "" | plain | clip)})
    | if $line | from_person then .items += [{id: $line.uuid, kind: "user", text: ($line.message.content | plain)}] else . end
  elif $line.type == "attachment" and $line.attachment.type == "queued_command" and $line.attachment.commandMode == "prompt" then
    .items += [{id: $line.uuid, kind: "user", text: ($line.attachment.prompt | plain)}]
  elif $line.type == "assistant" then
    reduce ($line.message.content[]?) as $part (.;
      if $part.type == "text" and ($part.text | test("\\S")) then
        .items += [{id: $line.uuid, kind: "agent", text: $part.text}]
      elif $part.type == "tool_use" then
        if .items[-1].kind == "tools" then .items[-1].tools += [$part | tool]
        else .items += [{id: $part.id, kind: "tools", tools: [$part | tool]}] end
      else . end)
  else . end)
| .results as $results
| {
    $stamp,
    items: (.items[-150:] | map(if .kind == "tools" then .tools |= map(. + ($results[.id] // {})) else . end))
  }
