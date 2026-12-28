// Ctrl+Tab through the shown space's tabs, most recent first. Add an empty
// floating block with this mod to a layout: it keeps the order in shared
// "tab.mru" (picker-edited reads it too) and opens the panel on the keys
// "tab-switcher.next" and "tab-switcher.prev". Releasing ctrl goes to the tab.

import { View, div, svg, image } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, run, openOverlay, closeOverlay, props, theme, shared, setShared, nextCommand } from "herdr";

// Shared by the floating block and its panel: both receive the commands.
let open = false;

const activeSpace = () => spaces().find(s => s.active);

// Same names as sheet-tabs: a tab nobody named follows its agent's live title.
const clean = s => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").replace(/^\[ [!.] \] /, "").trim();
function label(tab, lead) {
  const prog = lead?.program?.name;
  const base = tab.named ? tab.name : prog ?? "Terminal";
  if (!lead?.program?.agent) return base;
  const live = clean(lead.title);
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling = live && live !== lead.terminal && live !== prog && !path && !live.includes("@") && live.toLowerCase() !== lead.program.key;
  return (tab.name === prog || !tab.named) && telling ? live : base;
}

export default class TabSwitcher extends View {
  init(_props, cx) {
    this.ids = props()?.ids;
    if (this.ids) {
      this.at = props().at;
      this.scroll = ScrollHandle.new();
      this.focus = cx.focus_handle();
      this.focus.focus();
    }
    cx.spawn(async cx => {
      for (;;) {
        const by = { next: 1, prev: -1 }[await nextCommand()];
        if (!by) continue;
        if (this.ids) this.move(by);
        else if (!open) this.openPanel(by);
        cx.notify();
      }
    });
  }

  close() {
    if (this.ids) open = false;
  }

  remember() {
    const tab = activeSpace()?.tabs.find(c => c.active);
    const mru = shared("tab.mru") ?? [];
    if (tab && mru[0] !== tab.id) setShared("tab.mru", [tab.id, ...mru.filter(id => id !== tab.id)].slice(0, 200));
  }

  openPanel(by) {
    const mru = shared("tab.mru") ?? [];
    const rank = tab => tab.active ? -1 : mru.includes(tab.id) ? mru.indexOf(tab.id) : mru.length;
    const ids = (activeSpace()?.tabs ?? []).filter(tab => !tab.settled).sort((a, b) => rank(a) - rank(b)).map(tab => tab.id);
    if (ids.length < 2) return;
    open = true;
    openOverlay({ mod: "tab-switcher", kind: "popup", at: "top", offset: 40, width: 420, props: { ids, at: by > 0 ? 1 : ids.length - 1 } });
  }

  tabs() {
    const tabs = activeSpace()?.tabs ?? [];
    return this.ids.map(id => tabs.find(tab => tab.id === id)).filter(Boolean);
  }

  move(by) {
    const count = this.tabs().length;
    if (!count) return;
    this.at = (this.at + by + count) % count;
    if (count > 9) this.scroll.scroll_to_item(this.at);
  }

  pick(tab) {
    closeOverlay(props().overlay);
    if (tab) run("tab.select", { id: tab.id });
  }

  render() {
    if (!this.ids) {
      this.remember();
      return div();
    }
    const t = theme();
    const tabs = this.tabs();
    const allPanes = panes();
    return v_flex().id("tab-switcher").track_focus(this.focus).w_full().min_h(0).p(5).bg(t.popover).text_size(12.8)
      .when(tabs.length > 9, el => el.h(300).overflow_y_scrollbar().mode("hover").track_scroll(this.scroll))
      .on_modifiers_changed(e => { if (!e.modifiers.control) this.pick(tabs[this.at]); })
      .on_key_down((e, cx) => {
        if (e.key === "escape") closeOverlay(props().overlay);
        else if (e.key === "up" || e.key === "down") this.move(e.key === "down" ? 1 : -1);
        else if (e.key === "enter") this.pick(tabs[this.at]);
        else return;
        cx.stop_propagation();
        cx.notify();
      })
      .children(tabs.map((tab, i) => {
        const lead = allPanes.find(p => p.tab === tab.id && p.program?.agent) ?? allPanes.find(p => p.tab === tab.id);
        const program = lead?.program;
        return h_flex().id(`switch-${tab.id}`).h(31).px(8).gap(9).rounded(7).items_center().flex_none()
          .text_color(t.foreground).when(i === this.at, el => el.bg(t.selected)).hover(s => s.bg(t.hover)).cursor_pointer()
          .on_click(() => this.pick(tab))
          .child(div().size(14).flex_none().when(Boolean(program?.icon), el => el.child(program.tint ? svg(program.icon).size(14).text_color(t.muted) : image(program.icon).size(14))))
          .child(div().flex_1().min_w(0).truncate().child(label(tab, lead)))
          .when(tab.status === "working", el => el.child(svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900)))
          .when(tab.status === "blocked" || tab.status === "done", el => el.child(div().size(6).rounded(3).flex_none().bg(t[tab.status])));
      }));
  }
}
