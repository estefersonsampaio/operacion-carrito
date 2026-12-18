// Utilidades comunes
const CH = ["mercadona", "dia", "ahorramas"];
const NOM = { mercadona: "Mercadona", dia: "Dia", ahorramas: "Ahorramas" };
const COL = { mercadona: "#1BAF7A", dia: "#E53935", ahorramas: "#F59E0B" };
const C = { ink: "#1E2A24", muted: "#6E7872", blue: "#3B6FA8", mb: "#2E86C1", fab: "#AEB6BF", igual: "#D5D8DC", card: "#EDE5D1", bg: "#F6F1E4", dark: "#2B3A33" };
const G = window.DATA_GRAFICOS;

// números en formato español
function fmt(x, d = 0) {
  if (x === null || x === undefined || Number.isNaN(x)) return "";
  const s = Math.abs(x).toFixed(d).split(".");
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (x < 0 ? "−" : "") + s.join(",");
}
const eur = (x, d = 2) => fmt(x, d) + " €";

// crea un elemento con clases y html
function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

// aparición escalonada de elementos .ent
function aparecer(root, base = 150, paso = 120) {
  root.querySelectorAll(".ent").forEach((e, i) => {
    const d = e.dataset.d !== undefined ? +e.dataset.d : base + i * paso;
    setTimeout(() => e.classList.add("on"), d);
  });
}

// contador animado
function contar(el, hasta, { d = 0, dur = 1400, desde = 0, suf = "", pre = "", delay = 0 } = {}) {
  const t0 = performance.now() + delay;
  const f = now => {
    const p = Math.min(1, Math.max(0, (now - t0) / dur));
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = pre + fmt(desde + (hasta - desde) * e, d) + suf;
    if (p < 1) el._raf = requestAnimationFrame(f);
  };
  el.textContent = pre + fmt(desde, d) + suf;
  el._raf = requestAnimationFrame(f);
}

// tooltip
const tip = {
  el: null,
  show(html, ev) {
    this.el = this.el || document.getElementById("tooltip");
    this.el.innerHTML = html; this.el.style.opacity = 1; this.move(ev);
  },
  move(ev) {
    if (!this.el) return;
    const w = this.el.offsetWidth, x = ev.clientX + 16 + w > innerWidth ? ev.clientX - w - 16 : ev.clientX + 16;
    this.el.style.left = x + "px"; this.el.style.top = (ev.clientY + 14) + "px";
  },
  hide() { if (this.el) this.el.style.opacity = 0; }
};
function conTip(sel, fnHtml) {
  sel.on("mouseenter", (ev, d) => tip.show(fnHtml(d), ev)).on("mousemove", ev => tip.move(ev)).on("mouseleave", () => tip.hide());
}

// tablas en columnas (diccionario) -> acceso por fila
function tablaCol(t) {
  const cols = t.cols;
  const get = (i, c) => {
    const col = t.data[c]; const v = col.v[i];
    if (v === null || v === undefined) return null;
    return col.t === "s" ? col.d[v] : v;
  };
  return { n: t.n, cols, get, tipo: c => t.data[c].t };
}

// nombres cortos de las familias (los mismos de la slide 4 de la v7)
const CORTO = {"Agua mineral sin gas": "Agua mineral", "Detergente líquido de uso general para ropa": "Detergente ropa",
 "Leche entera convencional": "Leche entera", "Aceite de oliva virgen extra": "Aceite de oliva",
 "Huevos de gallina": "Huevos", "Papel higiénico seco": "Papel higiénico", "Café molido natural": "Café molido",
 "Lavavajillas a mano": "Lavavajillas", "Patata fresca": "Patata", "Garbanzos cocidos sin preparación": "Garbanzos cocidos",
 "Cebolla fresca": "Cebolla", "Pechuga de pollo fresca": "Pechuga de pollo", "Arroz redondo seco": "Arroz redondo",
 "Espaguetis secos convencionales": "Espaguetis", "Mantequilla sin sal": "Mantequilla", "Aceite de girasol convencional": "Aceite de girasol",
 "Guisantes congelados sin preparar": "Guisantes congelados", "Pan de molde blanco con corteza": "Pan de molde",
 "Queso de untar natural convencional": "Queso de untar", "Sal fina de mesa": "Sal fina", "Yogur natural convencional sin endulzar": "Yogur natural",
 "Lentejas pardinas secas": "Lentejas pardinas", "Harina de trigo común": "Harina de trigo", "Copos de avena simples": "Copos de avena",
 "Zanahoria fresca entera": "Zanahoria", "Banana fresca": "Banana"};
const corta = f => CORTO[f] || f;
