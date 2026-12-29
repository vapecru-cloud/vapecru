// Cru. — solo la home: video, punto viola, news a scorrimento, barra in basso, quiz con i liquidi consigliati, WhatsApp, orari.
// Regole: un solo ascoltatore di scorrimento; nel fotogramma si scrivono solo transform e opacity.
// Usa $, $$, clamp, reduce, lock, goTo ed esc di site.js e treLiquidi di liquidi.js.

const SECTIONS = ["quiz", "dove", "journal"];
const WHATSAPP = "393429754687";

/* Sezione in cui sei: voce accesa nel menu e nella barra in basso */
(function spy() {
  const items = $$("[data-spy]");
  let current = null, lockUntil = 0;
  const set = (id) => { if (id === current) return; current = id; items.forEach((a) => a.classList.toggle("on", a.dataset.spy === id)); };
  const vis = {};
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (vis[e.target.id] = e.isIntersecting));
    if (performance.now() < lockUntil) return;
    set(SECTIONS.filter((id) => vis[id]).pop() || null);
  }, { rootMargin: "-45% 0px -50% 0px" });
  SECTIONS.forEach((id) => io.observe(document.getElementById(id)));
  addEventListener("cru:goto", (e) => {
    const id = e.detail;
    if (SECTIONS.includes(id)) { set(id); lockUntil = performance.now() + 1400; }
    if (id === "dove") setTimeout(() => { const w = $("#sign"); w.classList.add("flash"); setTimeout(() => w.classList.remove("flash"), 1200); }, 700);
  });
})();

/* Video dell'header a qualità originale: il formato HEVC (identico al girato) dove il browser lo legge, altrimenti la copia H.264
   alla stessa risoluzione. Fermo quando non si vede. Con "risparmio dati" o movimento ridotto resta il primo fotogramma. */
(function video() {
  const v = $("#bgv"), hero = $("#hero");
  if (!v || reduce || (navigator.connection && navigator.connection.saveData)) return;
  const scelta = v.dataset.sources.split(",").map((x) => x.split("|")).find(([, tipo]) => v.canPlayType(tipo)) || [];
  if (!scelta[0]) return;
  const play = () => { const p = v.play(); p && p.catch(() => {}); };
  const via = () => { // il video parte quando la pagina è già pronta: prima arrivano logo, testi e primo fotogramma
    v.preload = "auto"; v.src = scelta[0];
    new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause())).observe(hero);
  };
  document.readyState === "complete" ? via() : addEventListener("load", via, { once: true });
})();

/* Il punto: si muove da subito, appena compare "Tutto parte da un punto": entra da destra e scorre verso il centro mentre la frase scivola a sinistra;
   arrivato al centro si apre fino a riempire lo schermo di viola e appare la scritta. Alla fine il viola sfuma nella crema della sezione dopo.
   È un cerchio ritagliato (clip-path), non un cerchio enorme rimpicciolito: resta tondo e nitido a ogni grandezza.
   Con il dito segue lo scorrimento senza ritardo; con la rotella del computer un piccolo inseguimento lo rende morbido. */
(function portale() {
  const portal = $("#portale"), stick = $(".stick", portal), disc = $(".disc", portal), alba = $(".alba", portal), pre = $(".pre", portal), post = $(".post", portal);
  if (reduce) return;
  const inout = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const out = (t) => t + 0.35 * t * (1 - t);                    // parte subito, a velocità costante, e rallenta appena al centro
  const seg = (p, a, b, f = inout) => f(clamp((p - a) / (b - a)));
  const dito = matchMedia("(pointer: coarse)").matches;
  let m = {}, cur = 0, target = 0, raf = 0;
  const measure = () => {
    const W = stick.offsetWidth, S = stick.offsetHeight, H = S / 1.18, vh = innerHeight; // H: lo schermo con la barra di Safari chiusa
    const cy = pre.offsetTop;                                       // il centro della scena
    const start = portal.offsetTop + cy - vh;                  // la frase sta entrando dal basso: il punto parte adesso
    const fine = portal.offsetHeight - H;                          // qui la sezione dopo si affaccia dal basso: il viola è già diventato crema
    const total = portal.offsetTop + fine - start;
    const at = (px) => clamp((portal.offsetTop - start + px) / total); // punto del percorso, in pixel dopo il blocco
    const r0 = clamp(W * 0.045, 14, 22);
    m = { start, total, W, r0, cy, R: Math.hypot(W / 2, Math.max(cy, S - cy)) + 4,
      x0: W + r0 + 2, out: W / 2 + pre.offsetWidth / 2 + 40,
      arriva: at(H * 0.38), scritta0: at(H * 0.56), scritta1: at(H * 0.8), apre: at(H * 0.9), via0: at(H * 1.08), via1: at(H * 1.27), alba0: at(H * 1.08), alba1: at(H * 1.4) };
  };
  const draw = (p) => {
    const mv = seg(p, 0, m.arriva, out);                           // il punto si muove da subito, poi rallenta al centro
    const g = seg(p, m.arriva * 0.96, m.apre);                     // al centro si apre
    const r = m.r0 + (m.R - m.r0) * g * g;
    const x = m.x0 + (m.W / 2 - m.x0) * mv;
    disc.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${m.cy.toFixed(1)}px)`;
    disc.style.visibility = x - r >= m.W ? "hidden" : "visible";   // finché il punto è fuori schermo non esiste nemmeno per Safari
    pre.style.transform = `translate3d(${(-mv * m.out).toFixed(1)}px, 0, 0)`;   // la frase scivola a sinistra insieme al punto: non si toccano mai
    pre.style.opacity = (1 - seg(p, m.arriva * 0.6, m.arriva)).toFixed(3);
    const q = seg(p, m.scritta0, m.scritta1);
    post.style.opacity = (q * (1 - seg(p, m.via0, m.via1, (t) => t))).toFixed(3);
    alba.style.opacity = seg(p, m.alba0, m.alba1, (t) => t * t * (3 - 2 * t)).toFixed(3);
    post.style.transform = `translate3d(0, ${((1 - q) * 24).toFixed(1)}px, 0)`;
  };
  const pos = () => clamp((scrollY - m.start) / m.total);
  const tick = () => {
    cur += (target - cur) * 0.2;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    draw(cur);
    raf = cur === target ? 0 : requestAnimationFrame(tick);
  };
  const frame = () => {
    const y = scrollY;
    if (y < m.start - innerHeight || y > m.start + m.total + innerHeight) return;
    target = pos();
    if (dito) { cur = target; draw(cur); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  };
  measure(); target = cur = pos(); draw(cur);
  addEventListener("load", () => { measure(); target = cur = pos(); draw(cur); });
  let lw = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lw) { lw = innerWidth; measure(); frame(); } }, { passive: true });
  window.__cruFrame = frame;
})();

/* News in home: una riga che si scorre col dito; su computer anche con le frecce */
(function rail() {
  const r = $("#rail"); if (!r) return;
  const prev = $(".rail-btn.prev"), next = $(".rail-btn.next");
  const step = () => r.children[1].offsetLeft - r.children[0].offsetLeft;
  const vai = (n) => r.scrollBy({ left: n * step(), behavior: reduce ? "auto" : "smooth" });
  const stato = () => { prev.disabled = r.scrollLeft < 8; next.disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 8; };
  prev.addEventListener("click", () => vai(-3)); next.addEventListener("click", () => vai(3));
  r.addEventListener("scroll", stato, { passive: true }); addEventListener("resize", stato, { passive: true }); stato();
})();

/* Barra in basso: compare appena si inizia a scorrere (e la freccina dell'header sparisce, per non sovrapporsi) */
(function scroll() {
  const dock = $("#dock"), hero = $("#hero");
  let ticking = false, heroH = hero.offsetHeight;
  const update = () => { ticking = false; if (document.body.classList.contains("locked")) return; const mosso = scrollY > Math.min(90, heroH * 0.12); dock.classList.toggle("on", mosso); hero.classList.toggle("mosso", mosso); window.__cruFrame && window.__cruFrame(); };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  let lw = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lw) { lw = innerWidth; heroH = hero.offsetHeight; } }, { passive: true });
  update();
})();

/* Le famiglie di gusto: [nome, note brevi, dolcezza/freschezza/corpo, note, momento, per chi, consiglio] */
const FAMIGLIE = [
  ["Fresco", "Menta, eucalipto, ghiaccio.", [20, 95, 30], "Menta piperita, menta verde, eucalipto, liquirizia fresca.", "Mattina, dopo il caffè, d'estate.", "Chi vuole pulizia e una sensazione netta.", "Con un rapporto 50/50 il fresco si sente di più."],
  ["Agrumato", "Limone, arancia, bergamotto.", [35, 75, 30], "Limone, arancia rossa, bergamotto, pompelmo, lime.", "Pomeriggio, all'aperto.", "Chi cerca qualcosa di vivace e frizzante.", "Ottimo da solo o con un tocco di menta."],
  ["Fruttato", "Fragola, pesca, frutti di bosco.", [70, 50, 45], "Frutti rossi, pesca, mela, uva, anguria.", "Tutto il giorno, in giro.", "Chi arriva dalle sigarette e vuole cambiare aria del tutto.", "Si presta ai mix: fragola e menta, pesca e tè."],
  ["Tropicale", "Mango, ananas, maracuja.", [80, 45, 50], "Mango, ananas, maracuja, papaya, cocco.", "Estate, aperitivo, mare.", "Chi ama i gusti pieni e solari.", "Con un filo di fresco diventa ancora più leggero."],
  ["Cremoso", "Vaniglia, crema, latte.", [85, 10, 80], "Vaniglia, crema pasticcera, latte, panna.", "Sera, sul divano, fine pasto.", "Chi cerca morbidezza e un gusto avvolgente.", "Dà il meglio con più glicerina (70/30)."],
  ["Pasticceria", "Biscotto, crostata, cereali.", [85, 10, 85], "Biscotto al burro, crostata, cereali, cheesecake.", "Colazione o dopo cena.", "Chi ha il debole per il forno sotto casa.", "Gusti ricchi: al banco valutiamo insieme la gradazione."],
  ["Goloso", "Caramello, cioccolato, miele.", [95, 5, 90], "Caramello, cioccolato, miele, dulce de leche.", "Dopo cena, nel weekend.", "Chi vuole coccolarsi.", "Da alternare con un fresco per non stancare il palato."],
  ["Frutta secca", "Nocciola, mandorla, pistacchio.", [55, 5, 80], "Nocciola tostata, mandorla, pistacchio, noce.", "Pomeriggio, con il caffè.", "Chi cerca un dolce non stucchevole.", "Si sposa bene con le note tostate."],
  ["Tabaccoso", "Tabacco biondo, scuro, sigaro.", [25, 5, 90], "Tabacco biondo, Virginia, Kentucky, sigaro.", "Primi giorni, quando la sigaretta manca.", "Chi non vuole stravolgere le proprie abitudini.", "Un buon punto di partenza per chi arriva dalle sigarette."],
  ["Bevande", "Caffè, tè, cola, cocktail.", [45, 40, 60], "Espresso, tè nero, cola, mojito, amaro.", "Mattina o aperitivo.", "Chi vuole il gusto delle sue abitudini.", "Il caffè con una punta di nocciola è un classico del banco."],
  ["Speziato", "Cannella, anice, pepe.", [40, 30, 70], "Cannella, anice, chiodo di garofano, pepe rosa.", "Inverno, dopo cena.", "Chi ama i gusti decisi e un po' fuori dal coro.", "Da provare al banco prima di sceglierlo."],
];

/* Il risultato del quiz: serve alla scheda e al messaggio WhatsApp */
const scelta = { famiglia: null, liquidi: [] };

/* WhatsApp: il messaggio si scrive da solo con i tre liquidi consigliati (si può cambiare prima di inviarlo) */
function messaggioWhatsApp() {
  if (!scelta.famiglia) return "Ciao Cru.!";
  const righe = scelta.liquidi.map((l) => `• ${l[0]} (${l[1]}, ${l[2] === "s" ? "shot 20 ml" : "aroma 10 ml"})`);
  return `Ciao Cru.! Ho fatto il test sul sito: il mio cru potrebbe essere ${scelta.famiglia.toLowerCase()}.\nMi avete consigliato:\n${righe.join("\n")}\nVorrei passare a ritirarli o parlarne al banco. Cosa ne pensate?`;
}
const linkWhatsApp = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(messaggioWhatsApp())}`;
(function whatsapp() {
  const a = $("#wa");
  const aggiorna = () => (a.href = linkWhatsApp());
  aggiorna();
  addEventListener("cru:scelta", aggiorna);
})();

/* La scheda: i tre liquidi per te */
const apriScheda = (function scheda() {
  const sheet = $("#sheet"), sc = $("#sc"), page = $(".page", sheet);
  let opener = null, aperta = false, fine = 0;
  const chiudi = () => {
    if (!aperta) return;
    aperta = false;
    page.style.transform = ""; page.style.transition = "";
    sheet.classList.remove("on");
    isola(sheet, false);
    lock.set(false);
    opener && opener.focus({ preventScroll: true });
    fine = setTimeout(() => (sheet.hidden = true), reduce ? 0 : 260);
  };
  // il tasto (o il gesto) "indietro" del telefono chiude la scheda invece di uscire dal sito
  const esci = () => { if (history.state && history.state.scheda) history.back(); else chiudi(); };
  addEventListener("popstate", chiudi);
  const open = (from) => {
    const f = FAMIGLIE.find((x) => x[0] === scelta.famiglia);
    if (!f || aperta) return;
    aperta = true; opener = from || null; clearTimeout(fine);
    const liq = scelta.liquidi.map((l) => `<li class="liq"><img class="foto" src="img/liquidi/${encodeURIComponent(l[4])}.jpg" alt="" width="136" height="136">
      <div><h3>${esc(l[0])}</h3><p class="fmt">${esc(`${FORMATI[l[2]][1]} · ${l[1]}`).replace(/ · /g, "&nbsp;· ").replace(/(fa )?(\d+) ml/g, (x) => x.replace(/ /g, "&nbsp;"))}</p><p>${esc(l[3])}</p></div></li>`).join("");
    sc.innerHTML = `<h2 id="sheet-t">${esc(f[0])}</h2><ul class="liqs">${liq}</ul>
      <div class="azione"><a class="btn" href="${linkWhatsApp()}" target="_blank" rel="noopener noreferrer">Prenota su WhatsApp</a></div>`;
    history.pushState({ scheda: 1 }, "");
    lock.set(true);
    isola(sheet, true);
    sheet.hidden = false; page.scrollTop = 0;
    void sheet.offsetHeight; // fa partire la transizione subito
    sheet.classList.add("on");
    $(".x", sheet).focus({ preventScroll: true });
  };
  sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest(".x")) esci(); });
  addEventListener("keydown", (e) => e.key === "Escape" && aperta && esci());
  // su telefono si trascina giù col dito, come nelle app
  let y0 = null, dy = 0;
  page.addEventListener("touchstart", (e) => { y0 = page.scrollTop <= 0 && innerWidth < 760 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  page.addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0) { if (page.style.transform) page.style.transform = ""; return; }
    e.preventDefault();
    page.style.transition = "none"; page.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const molla = () => { if (y0 === null) return; y0 = null; page.style.transition = ""; if (dy > 110) esci(); else page.style.transform = ""; };
  page.addEventListener("touchend", molla); page.addEventListener("touchcancel", molla);
  return open;
})();

/* Il quiz porta a una famiglia e ai tre liquidi del negozio */
(function quiz() {
  const qz = $("#qz"), qs = $$(".q", qz), ans = {};
  const pick = ({ m, g, d }) => {
    if (g === "fresco") return "Fresco";
    if (g === "agrumi") return "Agrumato";
    if (g === "frutta") return m === "pranzo" || m === "giro" ? "Tropicale" : "Fruttato";
    if (g === "dolce") return m === "sera" ? "Cremoso" : "Pasticceria";
    if (g === "goloso") return m === "mattina" ? "Frutta secca" : "Goloso";
    if (d === "sigarette" || d === "scaldato") return "Tabaccoso";
    return m === "mattina" ? "Bevande" : "Speziato";
  };

  /* L'impronta cresce a ogni risposta: la prima la orienta, la seconda le dà il carattere, la terza la completa */
  const BASE = { cx: 1, cy: 0, dolce: 0.5, fresco: 0.4, corpo: 0.1, giro: 0.4, quanti: 0.26, alfa: 0.11, punto: 0, ...TINTE.crema };
  const segno = impronta($("#impronta"), BASE);
  const ordine = (k) => $$(`.q[data-k="${k}"] .opts button`, qz).findIndex((b) => b.dataset.v === ans[k]);
  const disegna = (i, subito) => {
    const s = { ...BASE };
    if (i > 0) { s.giro = 0.4 + ordine("m") * 1.45; s.quanti = 0.34; }
    if (i > 1) { const v = FAMIGLIE.find((x) => x[0] === pick(ans))[2]; s.dolce = v[0] / 100; s.fresco = v[1] / 100; s.corpo = v[2] / 250; s.quanti = 0.42; }
    if (i > 2) { // il disegno sta tutto nello spazio libero sopra il testo, a qualsiasi misura di schermo
      const largo = qz.clientWidth > 620, libero = $(".res .step-n", qz).getBoundingClientRect().top - qz.getBoundingClientRect().top;
      qz.style.setProperty("--libero", `${Math.round(libero)}px`);
      Object.assign(s, TINTE.teal, { giro: s.giro + 0.35 * ordine("d"), quanti: 0.4, alfa: 0.32, cx: largo ? 0.7 : 0.66, cy: (libero * 0.56) / qz.clientHeight, punto: Math.min(largo ? 17 : 12, libero * 0.09) });
    }
    segno.vai(s, subito ? 0 : i > 2 ? 1200 : 800);
  };

  let cur = 0;
  const go = (i) => {
    cur = i; qs.forEach((q, k) => q.classList.toggle("on", k === i));
    qz.classList.toggle("esito", i === 3);
    disegna(i);
    $("h3, .big", qs[i]).focus({ preventScroll: true }); // chi usa tastiera o lettore di schermo riparte dalla domanda nuova
    const r = qz.getBoundingClientRect(); // su telefono il riquadro resta tutto in vista, sopra la barra in basso
    if (r.top < 60 || (innerWidth < 760 && r.bottom > innerHeight - 80)) scrollBy({ top: r.top - 72, behavior: reduce ? "auto" : "smooth" });
  };
  qs.forEach((q, i) => $$(".opts button", q).forEach((b) => b.addEventListener("click", (e) => {
    const box = qz.getBoundingClientRect(), t = b.getBoundingClientRect(); // il giallo si apre da dove hai toccato
    qz.style.setProperty("--x", `${(e.clientX || t.left + t.width / 2) - box.left}px`);
    qz.style.setProperty("--y", `${(e.clientY || t.top + t.height / 2) - box.top}px`);
    ans[q.dataset.k] = b.dataset.v;
    $$(".opts button", q).forEach((x) => x.setAttribute("aria-pressed", x === b)); // tornando indietro si vede cosa avevi scelto
    if (i < 2) return go(i + 1);
    const nome = pick(ans), f = FAMIGLIE.find((x) => x[0] === nome);
    scelta.famiglia = nome;
    scelta.liquidi = treLiquidi(nome, ans.d === "svapo" ? "a" : "s"); // chi svapa già spesso preferisce l'aroma da 100 ml
    scelta.liquidi.forEach((l) => { new Image().src = `img/liquidi/${encodeURIComponent(l[4])}.jpg`; }); // le foto sono già pronte quando si apre la scheda
    $("#qr").textContent = nome;
    const perChi = f[5].replace(/^Chi /, "chi ").replace(/\.$/, "");
    $("#qn").textContent = `${f[1]} Perfetto per ${perChi}. Al banco lo assaggiamo e lo tariamo su di te.`;
    window.dispatchEvent(new Event("cru:scelta"));
    go(3);
  })));
  $$("[data-back]", qz).forEach((b) => b.addEventListener("click", () => go(Math.max(0, cur - 1))));
  $("#qa").addEventListener("click", () => { // si riparte da zero, davvero
    Object.keys(ans).forEach((k) => delete ans[k]);
    $$("[aria-pressed]", qz).forEach((b) => b.removeAttribute("aria-pressed"));
    scelta.famiglia = null; scelta.liquidi = []; // anche il messaggio WhatsApp dimentica il risultato di prima
    window.dispatchEvent(new Event("cru:scelta"));
    go(0);
  });
  $("#qo").addEventListener("click", (e) => apriScheda(e.currentTarget));
  addEventListener("resize", () => { if (cur === 3) disegna(3, true); }, { passive: true });
})();

/* Aperto o chiuso, adesso. L'ora è sempre quella di Lecce, anche se il telefono è impostato altrove,
   e si aggiorna da sola: chi lascia la pagina aperta non legge mai "Aperto" a negozio chiuso. */
(function sign() {
  const H = [[9 * 60, 13 * 60], [16 * 60, 20 * 60]]; // mattina e pomeriggio, dal lunedì al sabato
  const t = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const orologio = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const lecce = () => { const p = Object.fromEntries(orologio.formatToParts(new Date()).map((x) => [x.type, x.value])); return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), m: +p.hour * 60 + +p.minute, a: +p.year, g: Date.UTC(+p.year, p.month - 1, +p.day) }; };

  /* feste nazionali: il negozio è chiuso. La Pasquetta si calcola, le altre hanno la data fissa */
  const FESTE = ["1-1", "1-6", "4-25", "5-1", "6-2", "8-15", "10-4", "11-1", "12-8", "12-25", "12-26"], GIORNO = 864e5;
  const pasquetta = (y) => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
    f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - (c % 4)) % 7, k = Math.floor((a + 11 * e + 22 * f) / 451), n = e + f - 7 * k + 114; return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 2); };
  const lavora = (g) => { const x = new Date(g), y = x.getUTCFullYear(); return x.getUTCDay() !== 0 && !FESTE.includes(`${x.getUTCMonth() + 1}-${x.getUTCDate()}`) && g !== pasquetta(y); };
  const NOMI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  const riapre = (g, d) => { let n = 1; while (!lavora(g + n * GIORNO)) n++; return n === 1 && d !== 0 ? "domani" : NOMI[(d + n) % 7]; };

  /* la giornata a colpo d'occhio: due tratti pieni quando il negozio è aperto, il punto è adesso */
  const barra = $("#giornata"), DA = 8 * 60, A = 21 * 60, pos = (m) => ((m - DA) / (A - DA)) * 100;
  H.forEach(([a, b]) => { const i = document.createElement("i"); i.style.left = pos(a) + "%"; i.style.width = pos(b) - pos(a) + "%"; barra.appendChild(i); });
  const adesso = document.createElement("b"); barra.appendChild(adesso);

  const aggiorna = () => {
    const { d, m, g } = lecce(), feriale = lavora(g);
    const slot = feriale && H.find(([a, b]) => m >= a && m < b);
    let note;
    if (slot) note = `Siamo al banco fino alle ${t(slot[1])}.`;
    else if (feriale && m < H[0][0]) note = `Apriamo oggi alle ${t(H[0][0])}.`;
    else if (feriale && m >= H[0][1] && m < H[1][0]) note = `In pausa. Riapriamo alle ${t(H[1][0])}.`;
    else note = `Riapriamo ${riapre(g, d)} alle ${t(H[0][0])}.`;
    $("#st").textContent = slot ? "Aperto" : "Chiuso";
    $("#sn").textContent = note;
    const fasce = H.map(([a, b]) => `${t(a)}–${t(b)}`).join("<br>");
    $("#hours tbody").innerHTML = `<tr class="${feriale ? "today" : ""}"><td>Lunedì – Sabato</td><td>${fasce}</td></tr>
      <tr class="${d ? "" : "today"}"><td>Domenica</td><td>Chiuso</td></tr>`;
    barra.classList.toggle("chiuso", !feriale);
    adesso.style.left = clamp(pos(m), 0, 100) + "%";
  };
  aggiorna();
  setInterval(aggiorna, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) aggiorna(); });
})();
