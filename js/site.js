// Cru. — comportamenti comuni a tutte le pagine: filtro 18+, menu, link interni, comparse.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Ogni testo che finisce dentro la pagina passa da qui: niente codice nascosto nei dati.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Il sito non si lascia mettere dentro pagine altrui (contro i clic "rubati") */
if (window.top !== window.self) { document.documentElement.hidden = true; try { window.top.location = window.self.location.href; } catch (_) {} }

/* Con una finestra aperta (menu, scheda, ingresso 18+) tutto il resto non si può toccare né raggiungere con la tastiera */
function isola(el, on) {
  [...document.body.children].forEach((x) => { if (x !== el && x.tagName !== "SCRIPT" && !(el.id === "drawer" && x.id === "nav")) x.inert = on; });
}

/* Blocco dello scorrimento che funziona anche su iPhone (menu, schede e filtro aperti) */
const lock = (function () {
  let y = 0, on = false;
  return {
    freed: 0, // momento in cui la pagina è stata sbloccata
    set(v) {
      if (v === on) return;
      on = v;
      if (v) { y = scrollY; document.body.style.top = `-${y}px`; document.body.classList.add("locked"); }
      else { document.body.classList.remove("locked"); document.body.style.top = ""; scrollTo(0, y); this.freed = performance.now(); }
    },
  };
})();

/* Scorrimento verso un elemento della pagina: morbido; immediato se un menu o una scheda
   l'ha appena sbloccata (lì il browser ignorerebbe lo scorrimento morbido) */
function goTo(id) {
  const t = id === "top" ? null : document.getElementById(id);
  if (id !== "top" && !t) return;
  let top = t ? t.getBoundingClientRect().top + scrollY : 0;
  // su telefono, se titolo e riquadro non stanno insieme nello schermo, si mostra il riquadro intero (tra menu e barra in basso)
  const mira = t && t.dataset.mira && innerWidth < 760 && document.getElementById(t.dataset.mira);
  if (mira) { const r = mira.getBoundingClientRect(); if (r.bottom + scrollY - top > innerHeight - 80) top = r.top + scrollY - 72; }
  if (t && t.hasAttribute("tabindex")) t.focus({ preventScroll: true });
  const instant = reduce || performance.now() - lock.freed < 600;
  scrollTo({ top, behavior: instant ? "auto" : "smooth" });
}

/* Filtro 18+ (la scelta resta salvata in questo browser) */
(function ageGate() {
  let ok = false;
  try { ok = localStorage.getItem("cru.18") === "si"; } catch (_) {}
  if (ok) return;
  const meta = location.hash; // se si arrivava a una sezione precisa ci si va dopo la conferma
  const g = document.createElement("div");
  g.className = "agegate";
  g.setAttribute("role", "dialog");
  g.setAttribute("aria-modal", "true");
  g.innerHTML = `<div><img class="mark" src="img/brand/TORNADO+VAPE+CRU_PANNA.svg" alt="Cru. Vape"><p>Qui si parla di svapo.<br>Si entra solo da maggiorenni.</p>
    <div class="ctas"><button class="btn" type="button" data-yes>Ho 18 anni o più</button><a class="link" href="https://www.google.com">Esci <span>›</span></a></div></div>`;
  document.body.appendChild(g);
  lock.set(true);
  isola(g, true);
  document.documentElement.classList.remove("g18"); // la domanda è a schermo e copre tutto: il fondo provvisorio va tolto ORA, altrimenti copre anche lei
  $("[data-yes]", g).focus({ preventScroll: true });
  $("[data-yes]", g).addEventListener("click", () => {
    try { localStorage.setItem("cru.18", "si"); } catch (_) {}
    isola(g, false);
    lock.set(false);
    g.remove(); // tolto subito: niente velo trasparente che resta sopra la pagina
    window.dispatchEvent(new Event("cru:enter"));
    if (meta.length > 1) goTo(meta.slice(1));
  });
})();

/* Menu a scomparsa da sinistra (su tutti gli schermi) */
const drawer = (function () {
  const d = $("#drawer"), b = $(".burger");
  let open = false, fine = 0;
  const set = (on) => {
    if (on === open) return;
    open = on;
    clearTimeout(fine);
    b.setAttribute("aria-expanded", on);
    b.setAttribute("aria-label", on ? "Chiudi il menu" : "Apri il menu");
    lock.set(on);
    isola(d, on);
    if (on) { d.hidden = false; void d.offsetHeight; d.classList.add("on"); }
    else { d.classList.remove("on"); fine = setTimeout(() => (d.hidden = true), reduce ? 0 : 320); } // esce scorrendo, poi sparisce davvero
  };
  b.addEventListener("click", () => set(!open));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { set(false); b.focus({ preventScroll: true }); } });
  d.addEventListener("click", (e) => { if (e.target === d) set(false); }); // tocco fuori dal pannello: si chiude
  addEventListener("pageshow", (e) => { if (e.persisted) set(false); }); // tornando indietro il menu non resta aperto
  return { close() { if (!open) return false; set(false); return true; } };
})();

/* Link: se portano a una sezione di questa stessa pagina si scorre morbidi, altrimenti si apre la pagina */
const samePage = (url) => url.origin === location.origin && url.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === "_blank") return;
  const url = new URL(a.href, location.href);
  if (!url.hash || !samePage(url)) { drawer.close(); return; } // un'altra pagina: il browser la apre
  const id = url.hash.slice(1);
  if (id !== "top" && !document.getElementById(id)) { drawer.close(); return; } // niente sezione con quel nome: decide la pagina
  e.preventDefault();
  drawer.close();
  window.dispatchEvent(new CustomEvent("cru:goto", { detail: id }));
  goTo(id);
  history.replaceState(null, "", url.hash);
});

/* Dall'elenco all'articolo la foto si apre, e tornando indietro si richiude al suo posto (dove il browser lo sa fare; altrove si cambia pagina normalmente) */
(function fotoContinua() {
  const file = (u) => new URL(u, location.href).pathname.split("/").pop();
  const prepara = (vt, url) => {
    ["ready", "finished", "updateCallbackDone"].forEach((k) => vt[k] && vt[k].catch(() => {})); // un passaggio interrotto non è un errore
    const c = url && $$(".card .cover").find((x) => { const r = x.getBoundingClientRect(); return file(x.closest("a").href) === file(url) && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    if (!c) return;
    c.style.viewTransitionName = "foto";
    const via = () => (c.style.viewTransitionName = "");
    vt.finished.then(via, via);
  };
  addEventListener("pageswap", (e) => { if (e.viewTransition) prepara(e.viewTransition, e.activation && e.activation.entry && e.activation.entry.url); });
  addEventListener("pagereveal", (e) => { if (e.viewTransition) prepara(e.viewTransition, window.navigation && navigation.activation && navigation.activation.from && navigation.activation.from.url); });
})();

/* Pagina attiva nel menu */
(function current() {
  const here = location.pathname.split("/").pop() || "index.html";
  $$(".nav .links a, .drawer a").forEach((a) => { const f = new URL(a.href).pathname.split("/").pop(); if (f === here && here !== "index.html") a.setAttribute("aria-current", "page"); });
})();

$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
