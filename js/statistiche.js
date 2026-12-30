// Cru. — statistiche con Google Analytics, SOLO per chi accetta. Prima del sì non parte nessuna richiesta verso Google.
// Cosa si conta: pagine, scorrimento, sezioni viste, ogni tocco su link e tasti, il test. Mai: nomi, numeri, testo dei messaggi WhatsApp,
// né la risposta "Da dove arrivi?" (dice se una persona fuma: non serve e non esce dal telefono).

(function statistiche() {
  const ID = "G-82VTJHV94Q", CHIAVE = "cru.stat", DURATA = 365 * 864e5; // la scelta vale 12 mesi, poi si richiede
  const VERO = /(^|\.)vapecru\.it$/.test(location.hostname); // le anteprime si riconoscono e restano fuori dai numeri veri
  let acceso = false;

  const leggi = () => { try { const s = JSON.parse(localStorage.getItem(CHIAVE)); return s && Date.now() - s.t < DURATA ? s.v : null; } catch (_) { return null; } };
  const salva = (v) => { try { localStorage.setItem(CHIAVE, JSON.stringify({ v, t: Date.now() })); } catch (_) {} };

  /* ---- Google Analytics ---- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const PROVA = VERO ? {} : { traffic_type: "internal", debug_mode: true }; // va in ogni invio
  const conta = (nome, dati) => { if (acceso) gtag("event", nome, { ...dati, ...PROVA }); };

  function accendi() {
    window[`ga-disable-${ID}`] = false;
    if (acceso) return;
    acceso = true;
    if (!document.querySelector("script[data-ga]")) {
      gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
      gtag("set", { // va dato con "set" e prima di tutto: dentro "config" Google lo scarta come doppione (provato il 30/12/2026)
        allow_google_signals: false, allow_ad_personalization_signals: false, // niente pubblicità
        cookie_expires: 31536000, cookie_flags: location.protocol === "https:" ? "SameSite=Lax;Secure" : "SameSite=Lax", // 12 mesi
        send_page_view: false, // la visita la contiamo noi, una volta sola
      });
      gtag("js", new Date());
      gtag("config", ID);
      const s = document.createElement("script");
      s.async = true; s.dataset.ga = ""; s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
      document.head.appendChild(s);
      conta("page_view");
    }
    osserva();
  }

  function spegni() { // chi cambia idea: si smette subito e i cookie di Google spariscono
    acceso = false;
    window[`ga-disable-${ID}`] = true;
    const domini = ["", location.hostname, "." + location.hostname.replace(/^www\./, "")];
    document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^_ga/.test(n))
      .forEach((n) => domini.forEach((d) => (document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`)));
  }

  /* ---- Che cosa ha toccato ---- */
  const pulito = (s) => (s || "").replace(/[\s›‹✕]+/g, " ").trim().slice(0, 90);
  const dove = (el) => {
    const zona = [["#nav", "menu in alto"], ["#drawer", "menu a scomparsa"], ["#dock", "barra in basso"], ["#sheet", "scheda liquidi"], [".footer", "piè di pagina"]].find(([s]) => el.closest(s));
    if (zona) return zona[1];
    const s = el.closest("section[id]");
    return s ? { hero: "apertura", portale: "le cru", quiz: "test", dove: "dove e quando", journal: "svapo news" }[s.id] || s.id : "contenuto";
  };
  const gusto = () => (typeof scelta !== "undefined" && scelta.famiglia) || undefined; // "scelta" è il risultato del test (home.js)

  document.addEventListener("click", (e) => {
    const el = e.target.closest("a[href], button");
    if (!el || !acceso || el.closest(".stat, .agegate, [data-scelte]")) return;
    const testo = pulito(el.getAttribute("aria-label") || (el.querySelector("h3") || el).innerText) || "senza testo", posizione = dove(el);
    if (el.matches(".opts button")) {
      const k = el.closest(".q").dataset.k, domanda = { m: "1 momento", g: "2 gusto", d: "3 provenienza" }[k];
      if (k === "m") conta("test_iniziato");
      return conta("test_risposta", k === "d" ? { domanda } : { domanda, risposta: testo });
    }
    if (el.id === "qo") conta("liquidi_aperti", { gusto: gusto() });
    let destinazione = "tasto";
    if (el.tagName === "A") {
      const u = new URL(el.href, location.href);
      if (u.protocol === "tel:") { conta("chiamata", { posizione }); destinazione = "telefono"; }
      else if (u.protocol === "mailto:") { conta("email", { posizione }); destinazione = "email"; }
      else if (u.hostname === "wa.me") { conta("contatto_whatsapp", { posizione, gusto: gusto() }); destinazione = "whatsapp"; } // mai il testo del messaggio
      else if (/(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname.startsWith("/maps")) { conta("indicazioni", { posizione }); destinazione = "google maps"; }
      else if (u.origin !== location.origin) { conta("link_esterno", { posizione, destinazione: u.hostname }); destinazione = u.hostname; }
      else destinazione = u.pathname + u.hash;
    }
    conta("tocco", { testo_tocco: testo, posizione, destinazione });
  }, true);

  let ultimo = null;
  addEventListener("cru:scelta", () => { const g = gusto(); if (g && g !== ultimo) conta("test_completato", { gusto: g }); ultimo = g || null; });

  /* ---- Quanto ha visto ---- */
  let osservato = false;
  function osserva() {
    if (osservato) return;
    osservato = true;
    const soglie = [25, 50, 75, 90];
    addEventListener("scroll", () => {
      if (!acceso || document.body.classList.contains("locked")) return;
      const p = ((scrollY + innerHeight) / document.documentElement.scrollHeight) * 100;
      while (soglie.length && p >= soglie[0]) conta("scroll", { percent_scrolled: soglie.shift() });
    }, { passive: true });
    if (!("IntersectionObserver" in window)) return;
    const attese = new Map(), io = new IntersectionObserver((v) => v.forEach((x) => { // vista = almeno un secondo a metà schermo
      clearTimeout(attese.get(x.target));
      if (x.isIntersecting) attese.set(x.target, setTimeout(() => { if (!acceso) return; conta("sezione_vista", { sezione: { hero: "apertura", portale: "le cru", quiz: "test", dove: "dove e quando", journal: "svapo news" }[x.target.id] || x.target.id }); io.unobserve(x.target); }, 1000));
    }), { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    const fine = /\/journal-/.test(location.pathname) && document.querySelector("main .fonti"), da = Date.now();
    if (fine) { const l = new IntersectionObserver(([x]) => { if (x.isIntersecting && acceso && Date.now() - da > 15000) { conta("articolo_letto"); l.disconnect(); } }, { threshold: [0, 0.5, 1] }); l.observe(fine); }
  }

  /* ---- La domanda ---- */
  let b = null;
  function chiudi() { if (b) { b.remove(); b = null; } }
  function chiedi(fuoco) {
    if (b) return;
    b = document.createElement("section");
    b.className = "stat"; b.setAttribute("aria-labelledby", "stat-t");
    b.innerHTML = `<button type="button" class="stat-x" data-no aria-label="Chiudi senza accettare">✕</button>
      <h2 id="stat-t" tabindex="-1">Possiamo contare la tua visita?</h2>
      <p>Usiamo Google Analytics per capire quali pagine ti servono. Usa dei cookie e parte solo se accetti. <a href="${location.pathname.includes("/privacy") ? "#cookie" : "/privacy.html#cookie"}">Leggi l'informativa</a></p>
      <div><button type="button" class="btn no" data-no>Rifiuta</button><button type="button" class="btn" data-si>Accetta</button></div>`;
    document.body.appendChild(b);
    b.addEventListener("click", (e) => {
      const si = e.target.closest("[data-si]");
      if (!si && !e.target.closest("[data-no]")) return;
      salva(si ? "si" : "no");
      if (si) accendi(); else spegni();
      chiudi();
    });
    if (fuoco) b.querySelector("h2").focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-scelte]")) chiedi(true); });

  /* ---- Avvio: prima la conferma dei 18 anni, poi la domanda ---- */
  const parti = () => { const v = leggi(); if (v === "si") accendi(); else if (v !== "no") chiedi(false); };
  if (document.querySelector(".agegate")) addEventListener("cru:enter", parti, { once: true }); else parti();
})();
