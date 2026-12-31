const root = document.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const all = (s: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(s));
$("#theme").onclick = () => {
  const dark = root.classList.toggle("dark");
  try {
    localStorage.theme = dark ? "dark" : "light";
  } catch {}
};
const menu = $("#menu");
function toggleMenu(open: boolean) {
  menu.setAttribute("aria-expanded", String(open));
  $("#nav").classList.toggle("open", open);
}
menu.onclick = () => toggleMenu(!$("#nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!(e.target as Element).closest("header")) toggleMenu(false);
});
let rest = 0;
window.addEventListener(
  "scroll",
  () => {
    root.classList.toggle("scrolled", scrollY > 30);
    root.classList.add("scrolling");
    clearTimeout(rest);
    rest = window.setTimeout(() => root.classList.remove("scrolling"), 360);
  },
  { passive: true },
);
const motion = matchMedia(
  "(pointer:fine) and (prefers-reduced-motion:no-preference)",
);
const lights = all(".spotlight").map((el, i) => ({
  el,
  x: 0,
  y: 0,
  r: i ? 0.067 : 0.105,
}));
let x = 0,
  y = 0,
  raf = 0,
  visible = false,
  card: HTMLElement | null = null;
let last = 0;
function follow(time: number) {
  const frames = last ? Math.max(0.2, Math.min(12, (time - last) / 16.67)) : 1;
  last = time;
  raf = 0;
  if (!visible || document.hidden || !motion.matches) return;
  let moving = false;
  for (const l of lights) {
    const r = 1 - (1 - l.r) ** frames;
    l.x += (x - l.x) * r;
    l.y += (y - l.y) * r;
    l.el.style.transform = `translate3d(${l.x}px,${l.y}px,0) translate(-50%,-50%)`;
    if (Math.abs(l.x - x) + Math.abs(l.y - y) > 0.5) moving = true;
  }
  if (card) {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--pointer-x", x - r.left + "px");
    card.style.setProperty("--pointer-y", y - r.top + "px");
  }
  if (navigator.hardwareConcurrency > 4)
    $(".sky img").style.transform =
      `scale(1.014) translate3d(${(lights[1].x / innerWidth - 0.5) * 9}px,${(lights[1].y / innerHeight - 0.5) * 7}px,0)`;
  if (moving) raf = requestAnimationFrame(follow);
  else last = 0;
}
document.addEventListener("pointermove", (e) => {
  if (!motion.matches || e.pointerType === "touch") return;
  x = e.clientX;
  y = e.clientY;
  card = (e.target as Element).closest(".glass");
  if (!visible) {
    lights.forEach((l) => {
      l.x = x;
      l.y = y;
    });
    visible = true;
    root.classList.add("lit");
  }
  if (!raf) raf = requestAnimationFrame(follow);
});
function hide() {
  root.classList.remove("lit");
  visible = false;
  last = 0;
}
document.documentElement.addEventListener("pointerleave", hide);
window.addEventListener("blur", hide);
motion.addEventListener("change", hide);
document.addEventListener("visibilitychange", () => {
  root.classList.toggle("paused", document.hidden);
  hide();
});
import "./interact";
import "./search";
root.classList.toggle("low", navigator.hardwareConcurrency <= 4);
root.classList.toggle("economy", navigator.hardwareConcurrency <= 6);
