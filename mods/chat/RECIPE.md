# Chat

Shows a Claude Code terminal as a chat, in the terminal's own place: your
messages in bubbles, answers as Markdown, tool calls folded into one line. The
agent keeps running in its terminal, and the other panes keep their size.

## Install

1. Copy this folder to `~/.config/herdr-app/mods/chat/`.
2. Add a key to the `global` section of `~/.config/herdr-app/keys.json`:
   `"cmd-j": "mod.open:chat"`. "Show agent as chat" in the command palette does
   the same without a key.
3. Run `herdr-app check ~/.config/herdr-app/mods/chat`.

Needs `jq` and a POSIX shell. It uses no other mod and works in any layout with
tabs. The folder must be named `chat`; `mod.clone` renames it safely.

## What you see

- The terminal shrinks to its pane header. The chat fills the rest of the pane,
  in a centered column of at most 760px.
- Your messages: right-aligned bubbles, at most 600px. Answers: plain Markdown.
- Consecutive tool calls: one dim line, "7 actions · last label · 1 failed".
- At the bottom, a text field that grows from 1 to 10 lines.

## How it behaves

- The key opens the chat, and closes it from the chat or the terminal's header.
- Click a line of actions to list them, click one for its input and output.
- Enter sends, Shift+Enter adds a line, Ctrl+C empties the field. A message that could not be sent goes
  back into the field, with a notification.
- The field takes the keyboard whenever the pane gains focus.
- Esc interrupts Claude while it works, as in the terminal. If it had not
  answered yet, your message comes back into the field.
- Working: a spinner under the last message. Blocked: a banner whose Answer
  button opens the terminal over the tab. Done and idle: nothing.
- It stays at the end while you are there, and stays put if you scrolled up.

## Built from

- `main.js`: the view, and the toggle that `mod.open` runs as an overlay.
  `pane.split`, `pane.resize`, `pane.close`, `terminal.peek`, `hc send`, `hc keys`.
- `transcript.sh`: terminal to pid (`hc get`), pid to session
  (`~/.claude*/sessions/<pid>.json`), session to transcript
  (`projects/*/<session>.jsonl`). Run every second while the window is visible.
- `transcript.jq`: transcript lines to chat items. `sh transcript.test.sh` tests it.
- Shared state: `chat.panes`, the chat pane of each terminal.

It runs `sh`, `jq` and `hc`, reads Claude Code's files under `~/.claude*`, and
makes no network request.

## Watch out

- Claude Code only, on this computer only.
- The session files and transcripts are Claude Code internals: an update can
  change them. A config folder outside `~/.claude*` is not found.
- Answers appear block by block. Images show as `[image]`.
- Only the last 150 items are shown, and rewound messages stay visible.
- Parking the terminal instead of shrinking it would drop the agent from the
  sidebar and its alerts.

## Done when

- `sh transcript.test.sh` prints `ok` and `herdr-app check` passes.
- Opening and closing the chat leaves every other pane's size unchanged.
- A message sent from the chat appears as a bubble, and its answer follows.
