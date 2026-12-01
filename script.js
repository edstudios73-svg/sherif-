const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- Mobile menu ----------
const toggle = $(".menu-toggle");
const setNav = (open) => {
  document.body.classList.toggle("nav-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
};
toggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });
matchMedia("(min-width: 961px)").addEventListener("change", (e) => { if (e.matches) setNav(false); });

// ---------- Mark today's meeting (Ghana is on UTC) ----------
const today = new Date().getUTCDay();
$$(`.times li[data-day="${today}"], .times-table tr[data-day="${today}"]`).forEach((el) => el.classList.add("is-today"));

// ---------- Event: time until it starts ----------
$$("[data-start]").forEach((ev) => {
  const out = $("[data-countdown]", ev);
  const start = new Date(ev.dataset.start);
  const end = new Date(ev.dataset.end);
  const update = () => {
    const now = new Date();
    const hideTiles = () => { const t = $("[data-tiles]", ev); if (t) t.hidden = true; };
    if (now >= end) { hideTiles(); out.textContent = "This service has taken place. Thank you for worshipping with us."; return; }
    if (now >= start) { hideTiles(); out.textContent = "Happening now. Come and worship with us."; return; }
    const ms = start - now;
    const days = Math.floor(ms / 86400000);
    const tiles = $("[data-tiles]", ev);
    if (tiles) {
      const set = (u, v) => { $(`[data-u="${u}"]`, tiles).textContent = v; };
      set("d", days);
      set("h", String(Math.floor((ms % 86400000) / 3600000)).padStart(2, "0"));
      set("m", String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0"));
      out.textContent = "";
      return;
    }
    out.textContent = days === 0 ? "Tonight" : days === 1 ? "Tomorrow" : `In ${days} days`;
  };
  update();
  setInterval(update, 60000);

  // Add to calendar (.ics)
  const ics = $("[data-ics]", ev);
  if (ics) {
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const body = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FDMI//Events//EN",
      "BEGIN:VEVENT", `UID:${ev.dataset.uid || "at-his-feet-2026"}@fdmi`,
      `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
      `SUMMARY:${ev.dataset.title || "At His Feet: worship all night"} (FDMI)`,
      "LOCATION:Church premises\\, last stop Adjen-Kotoku\\, next to Pick N Nikki School\\, Accra",
      "DESCRIPTION:Call 059 660 9093 or 020 171 3589",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    ics.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(body);
  }
});

// ---------- Lightbox ----------
const lb = $("#lightbox");
if (lb) {
  const links = $$("[data-lightbox]");
  const img = $("img", lb);
  const cap = $("figcaption", lb);
  let i = 0;
  let opener = null;
  const show = (n) => {
    i = (n + links.length) % links.length;
    const thumb = $("img", links[i]);
    img.src = links[i].href;
    img.alt = thumb.alt;
    cap.textContent = thumb.alt;
  };
  const close = () => {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (opener) opener.focus();
  };
  links.forEach((a, n) => a.addEventListener("click", (e) => {
    e.preventDefault();
    opener = a;
    show(n);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lb-close", lb).focus();
  }));
  const single = links.length < 2;
  $(".lb-prev", lb).hidden = single;
  $(".lb-next", lb).hidden = single;
  $(".lb-close", lb).addEventListener("click", close);
  $(".lb-prev", lb).addEventListener("click", () => show(i - 1));
  $(".lb-next", lb).addEventListener("click", () => show(i + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft" && !single) show(i - 1);
    if (e.key === "ArrowRight" && !single) show(i + 1);
  });
  let x0 = null;
  lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (x0 === null || single) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
}

// ---------- Hero slideshow ----------
const slides = $$(".hero-slide");
const dots = $$(".hero-dots button");
if (slides.length > 1) {
  let cur = 0;
  let timer = null;
  const show = (n) => {
    slides[cur].classList.toggle("is-active", false);
    dots[cur].setAttribute("aria-current", "false");
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.toggle("is-active", true);
    dots[cur].setAttribute("aria-current", "true");
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = () => { if (!reduce && !timer) timer = setInterval(() => show(cur + 1), 5000); };
  const stop = () => { clearInterval(timer); timer = null; };
  dots.forEach((d, i) => d.addEventListener("click", () => { stop(); show(i); start(); }));
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}

$$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
