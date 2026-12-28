// A Claude Code terminal shown as a chat: "mod.open:chat" on the terminal opens
// it in the terminal's place, again closes it. The terminal stays above, shrunk to
// its header: parking it would drop the agent from the sidebar and its alerts.
// This reads the agent's transcript and types replies with `hc send`.

import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle, Textarea, TextareaState, TextView } from "gpui-base";
import { agents, appHome, closeOverlay, exec, focused, notify, panes, props, run, setShared, shared, theme, window } from "herdr";

const icon = name => svg(`mods/chat/${name}.svg`).flex_none();
const fenced = (text, lang = "") => `~~~~${lang}\n${text}\n~~~~`;

async function toggle(cx) {
  const { pane, terminal } = focused() ?? {};
  if (panes().find(p => p.pane === pane)?.mod === "chat") return run("pane.close", { pane });
  const shown = shared("chat.panes")?.[terminal];
  if (panes().some(p => p.pane === shown)) return run("pane.close", { pane: shown });
  if (!agents().some(a => a.address === terminal && a.app === "claude-code"))
    return notify({ title: "Chat needs a Claude Code terminal", level: "warning" });
  run("pane.split", { direction: "down", pane, mod: "chat", props: { terminal } });
  await cx.sleep(50);
  const opened = focused()?.pane;
  if (panes().find(p => p.pane === opened)?.mod !== "chat") return;
  setShared("chat.panes", { ...shared("chat.panes"), [terminal]: opened });
  run("pane.resize", { direction: "up", pane: opened, px: 5000 });
}

export default class Chat extends View {
  init(_props, cx) {
    const { overlay, terminal } = props() ?? {};
    if (overlay) {
      cx.spawn(async cx => {
        await toggle(cx);
        closeOverlay(overlay);
      });
      return;
    }
    this.terminal = terminal;
    this.items = [];
    this.follow = true;
    this.open = new Set();
    this.scroll = ScrollHandle.new();
    this.input = TextareaState.new({ placeholder: "Reply…  (Shift+Enter for a new line)" });
    this.input.set_auto_grow(1, 10);
    this.input.on("submit", (e, cx) => { if (!e.shift) this.send(cx); });
    // A hidden view isn't rendered: leaving the tab is only seen here.
    this.input.on("blur", () => { this.active = this.isActive(); });
    this.input.focus();
    cx.spawn(async cx => {
      while (!this.closed) {
        if (!this.stamp || window()?.visible) await this.load(cx);
        await cx.sleep(1000);
      }
    });
  }

  close() {
    this.closed = true;
  }

  atEnd() {
    return this.scroll.offset().y + this.scroll.viewport_size().height >= this.scroll.content_size().height - 40;
  }

  toEnd() {
    this.scroll.scroll_to_item(this.items.length);
  }

  async load(cx) {
    const out = await exec("sh", [`${appHome()}/mods/chat/transcript.sh`, this.terminal, this.stamp ?? ""])
      .catch(e => ({ code: 1, stdout: "", stderr: String(e) }));
    if (this.closed) return;
    if (this.stamp) this.follow = this.atEnd();
    const error = out.code === 0 ? null : out.stderr.trim();
    if (!out.stdout && error === this.error) return;
    this.error = error;
    if (out.stdout) {
      ({ stamp: this.stamp, items: this.items } = JSON.parse(out.stdout));
      if (this.follow) this.toEnd();
    }
    cx.notify();
  }

  send(cx) {
    // Enter has already put its line break at the cursor.
    const at = this.input.selected_range().start;
    const raw = this.input.value();
    const text = (raw[at - 1] === "\n" ? raw.slice(0, at - 1) + raw.slice(at) : raw).trim();
    this.input.set_value("");
    if (!text) return;
    this.sending = text;
    this.toEnd();
    cx.notify();
    cx.spawn(async cx => {
      const out = await exec("hc", ["send", "--json", "--", this.terminal, text], { timeout: 90000 })
        .catch(e => ({ code: 1, stderr: String(e), stdout: "" }));
      if (this.closed) return;
      this.sending = null;
      if (out.code !== 0) {
        this.input.set_value([text, this.input.value()].filter(Boolean).join("\n"));
        notify({ title: "Message not sent", body: (out.stderr || out.stdout).trim(), level: "error" });
      }
      cx.notify();
    });
  }

  status() {
    return agents().find(a => a.address === this.terminal)?.status;
  }

  key(e, cx) {
    // Only while working: an idle Claude opens its rewind menu on Esc, unseen from here.
    if (e.key === "escape" && this.status() === "working") this.interrupt(cx);
    else if (e.key === "c" && e.modifiers.control) this.input.set_value("");
    else return;
    cx.stop_propagation();
  }

  interrupt(cx) {
    cx.spawn(async cx => {
      const out = await exec("hc", ["keys", "--json", this.terminal, "esc"]).catch(e => ({ code: 1, stderr: String(e) }));
      if (out.code !== 0) return notify({ title: "Could not interrupt Claude", body: out.stderr.trim(), level: "error" });
      await cx.sleep(700);
      await this.load(cx);
      const last = this.items[this.items.length - 1];
      if (this.closed || this.status() === "working" || last?.kind !== "user") return;
      // Interrupted before any answer, Claude puts the message back in its own
      // prompt, where it would be glued to the next one: move it here instead.
      await exec("hc", ["keys", "--json", this.terminal, "ctrl+c"]);
      if (!this.closed && !this.input.value()) this.input.set_value(last.text);
    });
  }

  flip(id, cx) {
    if (!this.open.delete(id)) this.open.add(id);
    cx.notify();
  }

  markdown(id, text) {
    return TextView.markdown(`chat-${id}`, text).selectable(true).raw_html(false);
  }

  bubble(t, id, text) {
    return h_flex().w_full().justify_end().child(
      div().min_w(0).max_w(600).px(14).py(9).rounded(14).bg(t.raised).child(this.markdown(id, text)));
  }

  fold(t, id, title, color) {
    return h_flex().id(`chat-fold-${id}`).gap(6).py(3).items_center().text_size(12.5).text_color(color)
      .cursor_pointer().hover(s => s.text_color(t.foreground))
      .on_click((_e, cx) => this.flip(id, cx))
      .child(icon(this.open.has(id) ? "chevron-down" : "chevron-right").size(12).text_color(t.dim))
      .child(div().min_w(0).truncate().child(title));
  }

  tools(t, { id, tools }) {
    const failed = tools.filter(tool => tool.error).length;
    const count = tools.length === 1 ? "" : `${tools.length} actions · `;
    const last = tools[tools.length - 1];
    const title = `${count}${last.label || last.name}${failed ? ` · ${failed} failed` : ""}`;
    return v_flex().w_full()
      .child(this.fold(t, `group-${id}`, title, t.dim))
      .when(this.open.has(`group-${id}`), el => el.child(
        v_flex().ml(5).pl(12).border_l(1).border_color(t.border).children(tools.map(tool => v_flex().w_full()
          .child(this.fold(t, tool.id, `${tool.name}  ${tool.label}`, tool.error ? t.blocked : t.muted))
          .when(this.open.has(tool.id), el => el.child(v_flex().pl(18).pb(8).gap(6).text_size(12)
            .child(this.markdown(`${tool.id}-in`, fenced(tool.detail, tool.lang)))
            .when(Boolean(tool.output), el => el.child(this.markdown(`${tool.id}-out`, fenced(tool.output))))))))));
  }

  item(t, item) {
    if (item.kind === "user") return this.bubble(t, item.id, item.text);
    if (item.kind === "tools") return this.tools(t, item);
    return div().w_full().child(this.markdown(item.id, item.text));
  }

  statusRow(t) {
    const status = this.status();
    if (this.error) return div().text_color(t.dim).child(this.error);
    if (status === "working") return h_flex().gap(8).items_center().text_color(t.dim)
      .child(icon("spinner").size(12).text_color(t.working).spin(900)).child("Working…  (Esc to interrupt)");
    if (status === "blocked") return h_flex().gap(10).items_center().px(12).py(8).rounded(10).bg(t.blocked + "1f")
      .child(div().flex_1().child("Claude needs an answer in the terminal."))
      .child(div().id("chat-answer").px(10).py(4).rounded(6).bg(t.raised).cursor_pointer().hover(s => s.bg(t.hover))
        .on_click(() => run("terminal.peek", { terminal: this.terminal })).child("Answer"));
    return div();
  }

  isActive() {
    return focused()?.pane === shared("chat.panes")?.[this.terminal];
  }

  render() {
    if (!this.terminal) return div();
    // Only when the pane gains focus, so selecting text in the chat still works.
    const active = this.isActive();
    if (active && !this.active) this.input.focus();
    this.active = active;
    const t = theme();
    const row = child => h_flex().w_full().flex_none().justify_center().px(24)
      .child(div().flex_1().min_w(0).max_w(760).child(child));
    return v_flex().id("chat").size_full().on_key_down((e, cx) => this.key(e, cx)).on_size_change((_size, cx) => { if (this.follow) { this.toEnd(); cx.notify(); } }).bg(t.background).text_color(t.foreground).text_size(14)
      .child(v_flex().id("chat-scroll").flex_1().min_h(0).py(20).gap(14)
        .overflow_y_scrollbar().track_scroll(this.scroll)
        .children(this.items.map(item => row(this.item(t, item)).id(`chat-row-${item.id}`)))
        .child(row(v_flex().gap(14)
          .when(Boolean(this.sending), el => el.child(this.bubble(t, "sending", this.sending ?? "").opacity(0.6)))
          .child(this.statusRow(t)))))
      .child(row(Textarea.new(this.input).w_full().px(14).py(10).rounded(14).border_1().border_color(t.input).bg(t.surface)).pb(16));
  }
}
