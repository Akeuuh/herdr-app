// Each agent's Pokémon, in place of its program icon: in its Poké Ball while idle,
// out while it works, jumping when it needs you. Picks and the picker dialog are the
// pokemon-agents mod's: shared("pokemon-agents") = { panes: { <pane id>: <dex number> } }.
import { div, image } from "gpui-kit";
import { shared, setShared, openOverlay, theme } from "herdr";

const KEY = "pokemon-agents";
const COUNT = 151; // pokemon-agents/names.js: a mod can't import another mod's files
const W = 32;
const H = 24;

const picks = () => shared(KEY)?.panes ?? {};

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Gives each new agent a Pokémon nobody has yet, stable per pane.
// shortcut: icons are downloaded by the pokemon-agents picker; on a new machine, open it once (alt-shift-p).
export function startPokemon(list, cx) {
  cx.timer.every(1000, () => {
    const saved = picks();
    const used = new Set(Object.values(saved));
    const fresh = {};
    for (const a of list()) {
      if (!a.pane || saved[a.pane]) continue;
      let id = (hash(a.pane) % COUNT) + 1;
      for (let i = 0; i < COUNT && used.has(id); i++) id = (id % COUNT) + 1;
      fresh[a.pane] = id;
      used.add(id);
    }
    if (!Object.keys(fresh).length) return;
    const next = { ...saved, ...fresh };
    const keys = Object.keys(next);
    for (let i = 0; i < keys.length - 300; i++) delete next[keys[i]]; // forget the oldest panes
    setShared(KEY, { panes: next });
  });
}

export function pickPokemon(a, tag) {
  if (!a?.pane) return;
  openOverlay({
    mod: "pokemon-agents",
    kind: "dialog",
    width: 640,
    height: 560,
    props: { picker: true, slot: a.pane, current: picks()[a.pane], tag },
  });
}

function ball(t) {
  const r = 8;
  return div()
    .relative().size(2 * r).rounded_full().overflow_hidden().border_1().border_color(t.foreground)
    .child(div().absolute().left(0).top(0).w(2 * r).h(r).bg("#e3350d"))
    .child(div().absolute().left(0).top(r).w(2 * r).h(r).bg("#f4f4f4"))
    .child(div().absolute().left(r - 3).top(r - 3).size(6).rounded_full().bg("#f4f4f4").border_1().border_color(t.foreground));
}

// Null when the agent has no Pokémon yet: the row keeps its program icon.
// A sub-agent has no pane to save a pick under: its Pokémon comes from its address.
export function pokemonIcon(a) {
  const id = a.pane ? picks()[a.pane] : (hash(a.address) % COUNT) + 1;
  if (!id) return null;
  const box = div().relative().w(W).h(H).flex_none().flex().items_center().justify_center();
  // Done: a caught ball, with the star that sparkles after a successful capture.
  if (a.status === "done")
    return box.child(ball(theme())).child(
      div().absolute().right(-1).top(-3).text_size(11).text_color("#f8c62c").child("★")
        .loop("opacity", { from: 0.3, to: 1, period: 900 }),
    );
  if (a.status !== "working" && a.status !== "blocked") return box.child(ball(theme()));
  const mon = image(`data/pokemon-agents/icons/${id}.png`).absolute().left(0).top(0).w(W).h(H);
  return box.child(a.status === "blocked" ? mon.loop("top", { from: 0, to: -5, period: 450, easing: "ease-out" }) : mon);
}
