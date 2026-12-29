// Cru. — l'impronta del gusto: linee che crescono attorno a un punto, come le curve di livello di un vigneto.
// Non è decorazione: la disegnano i dati della famiglia di gusto.
//   freschezza → quante linee e quanto fitte · corpo → quanto spesse · dolcezza → quanto morbide le onde
// Le risposte del test cambiano l'orientamento: ogni combinazione ha la sua impronta.
// Sta solo dove racconta il gusto di chi guarda: nel test. Non è uno sfondo: altrove le pagine restano pulite (scelta, 23/12/2026).
// Si ridisegna solo quando cambia qualcosa: da ferma non consuma niente.

function impronta(canvas, iniziale) {
  const ctx = canvas.getContext("2d");
  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NUM = ["cx", "cy", "dolce", "fresco", "corpo", "giro", "quanti", "alfa", "punto", "r", "g", "b"];
  let W = 0, H = 0, ora = { ...iniziale }, da = null, a = null, inizio = 0, durata = 0, raf = 0;

  function disegna() {
    if (!W || !H) return;
    const p = ora, cx = p.cx * W, cy = p.cy * H;
    ctx.clearRect(0, 0, W, H);
    const scala = Math.min(1.5, Math.max(0.85, Math.min(W, H) / 460));
    const passo = (16 + (1 - p.fresco) * 14) * scala;               // fresco = linee fitte
    const spesso = Math.min(passo * 0.52, (1.1 + p.corpo * 7.2) * scala); // corpo = linee spesse
    const lontano = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * p.quanti;
    const A1 = 0.035 + 0.085 * p.dolce, A2 = 0.03 + 0.035 * (1 - p.dolce), A3 = 0.022 * p.fresco;
    ctx.lineWidth = spesso;
    for (let R = p.punto + passo * 1.15; R < lontano; R += passo) {
      const f = Math.log(R / passo + 1), forza = Math.min(1, R / (passo * 7)); // vicino al punto le linee sono tonde, poi prendono carattere
      const n = Math.max(48, Math.min(180, Math.round(R / 4)));
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2;
        const onda = forza * (A1 * Math.cos(2 * t + p.giro + f * 0.9) + A2 * Math.cos(3 * t - p.giro * 1.7 + f * 1.2) + A3 * Math.cos(5 * t + p.giro * 0.6 - f));
        const q = R * (1 + onda), x = cx + q * Math.cos(t), y = cy + q * Math.sin(t);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(${p.r | 0},${p.g | 0},${p.b | 0},${(p.alfa * (1 - 0.75 * (R / lontano) ** 3)).toFixed(3)})`;
      ctx.stroke();
    }
    if (p.punto > 0.5) { ctx.beginPath(); ctx.arc(cx, cy, p.punto, 0, Math.PI * 2); ctx.fillStyle = "#A85FD2"; ctx.fill(); }
  }
  function misura() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(2, devicePixelRatio || 1);
    W = w; H = h; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    disegna();
  }
  function passo(t) {
    const k = Math.min(1, (t - inizio) / durata), e = 1 - (1 - k) ** 3;
    NUM.forEach((n) => (ora[n] = da[n] + (a[n] - da[n]) * e));
    disegna();
    raf = k < 1 ? requestAnimationFrame(passo) : 0;
  }
  new ResizeObserver(misura).observe(canvas);
  misura();
  return {
    vai(nuovo, ms = 900) {
      a = { ...(a || ora), ...nuovo };
      cancelAnimationFrame(raf);
      if (fermo || !ms) { ora = { ...a }; raf = 0; disegna(); return; }
      da = { ...ora }; durata = ms; inizio = performance.now(); raf = requestAnimationFrame(passo);
    },
  };
}
const TINTE = { crema: { r: 245, g: 238, b: 221 }, teal: { r: 8, g: 73, b: 72 } };
