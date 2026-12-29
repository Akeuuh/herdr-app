// Another mod may give agents their own icons in shared("agent-icons"):
// { <pane id or address>: { working, blocked, done, idle: image paths, menu?: overlay spec } }.
import { div, image } from "gpui-kit";
import { shared } from "herdr";

const W = 32;
const H = 24;

export const publishedIcon = (key) => shared("agent-icons")?.[key];

// Null when nothing is published: the row keeps its program icon.
export function drawPublished(published, status) {
  const path = published?.[status];
  if (!path) return null;
  const pic = image(path).absolute().left(0).top(0).w(W).h(H);
  const box = div().relative().w(W).h(H).flex_none();
  if (status === "blocked") return box.child(pic.loop("top", { from: 0, to: -5, period: 450, easing: "ease-out" }));
  return box.child(pic).when(status === "done", (el) =>
    el.child(
      div().absolute().right(-1).top(-3).text_size(11).text_color("#f8c62c").child("★")
        .loop("opacity", { from: 0.3, to: 1, period: 900 }),
    ),
  );
}
