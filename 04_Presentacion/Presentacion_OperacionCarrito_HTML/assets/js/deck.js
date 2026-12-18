// Navegación del deck, escala, ventanas, cronómetro y atajos
(function () {
  const ETAPAS = ["Introducción", "Datos", "Limpieza", "La cesta", "Integración", "EDA univariante", "EDA bivariante", "Hipótesis", "Pruebas 2 y 3", "Conclusión"];
  const stage = document.getElementById("stage");
  const cont = document.getElementById("slides");
  let actual = -1, nodos = [];

  // escala el escenario 1600x900 a la ventana
  function escalar() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `scale(${s})`;
  }
  addEventListener("resize", escalar); escalar();

  // etapas
  const et = document.getElementById("etapas");
  ETAPAS.forEach((e, k) => {
    const sp = h("span", "", e); sp.title = "Ir a " + e;
    sp.addEventListener("click", ev => {
      ev.stopPropagation();
      const i = k; // un botón por slide
      if (i >= 0 && i !== actual) ir(i, i < actual ? -1 : 1);
    });
    et.appendChild(sp);
  });

  SLIDES.forEach((s, i) => { const n = h("section", "slide"); n.dataset.i = i; cont.appendChild(n); nodos.push(n); });

  function ir(i, dir = 1) {
    if (i < 0 || i >= SLIDES.length || i === actual) return;
    const prev = actual;
    if (prev >= 0) {
      const p = nodos[prev]; p.classList.remove("activa"); p.classList.add("sale");
      if (SLIDES[prev].salir) SLIDES[prev].salir();
      setTimeout(() => { p.classList.remove("sale"); if (actual !== prev) p.innerHTML = ""; }, 600);
    }
    actual = i;
    const n = nodos[i]; n.innerHTML = "";
    SLIDES[i].render(n);
    void n.offsetWidth; n.classList.add("activa");
    // barra
    document.getElementById("num").textContent = (i + 1) + " / " + SLIDES.length;
    document.getElementById("progreso").firstChild.style.width = ((i + 1) / SLIDES.length * 100) + "%";
    [...et.children].forEach((sp, k) => {
      sp.className = k === i ? "actual" : (k < i ? "hecha" : "");
    });
    document.getElementById("barra").style.visibility = SLIDES[i].sinBarra ? "hidden" : "visible";
    history.replaceState(null, "", "#" + (i + 1));
    tip.hide();
  }
  function sig() { const s = SLIDES[actual]; if (s.paso && s.paso()) return; ir(actual + 1); }
  function ant() { const s = SLIDES[actual]; if (s.atras && s.atras()) return; ir(actual - 1, -1); }
  window.DECK = { ir, sig, ant, abrir };

  // ventanas
  const ov = { datos: document.getElementById("ov-datos"), sim: document.getElementById("ov-sim"), nb: document.getElementById("ov-nb"), ayuda: document.getElementById("ov-ayuda") };
  let abierta = null;
  function abrir(k) {
    cerrar();
    ov[k].classList.add("abierta"); abierta = k;
    if (k === "datos") DATOS.abrir(document.getElementById("datos-caja"));
    if (k === "nb") NOTEBOOKS.abrir(document.getElementById("nb-caja"));
    if (k === "sim") SIM.abrir(document.getElementById("sim-caja"));
  }
  function cerrar() { if (abierta) { ov[abierta].classList.remove("abierta"); abierta = null; tip.hide(); } }
  Object.values(ov).forEach(o => o.addEventListener("mousedown", e => { if (e.target === o) cerrar(); }));
  document.addEventListener("click", e => { if (e.target.closest(".cerrar")) cerrar(); });

  // cronómetro 15 min
  const cr = document.getElementById("crono");
  let fin = null, restante = 15 * 60, timer = null;
  function pintaCrono() {
    const r = Math.max(0, Math.round(restante));
    cr.textContent = String(Math.floor(r / 60)).padStart(2, "0") + ":" + String(r % 60).padStart(2, "0");
    cr.classList.toggle("aviso", r <= 300 && r > 120); cr.classList.toggle("urgente", r <= 120 && r > 0); cr.classList.toggle("fin", r === 0);
  }
  function tick() { restante = (fin - Date.now()) / 1000; pintaCrono(); if (restante <= 0) { clearInterval(timer); timer = null; } }
  function crono() {
    if (cr.classList.contains("oculto")) { cr.classList.remove("oculto"); restante = 15 * 60; fin = Date.now() + restante * 1000; timer = setInterval(tick, 250); cr.classList.remove("pausa"); pintaCrono(); }
    else { cr.classList.add("oculto"); clearInterval(timer); timer = null; }
  }
  cr.addEventListener("click", () => {
    if (timer) { clearInterval(timer); timer = null; cr.classList.add("pausa"); }
    else { fin = Date.now() + restante * 1000; timer = setInterval(tick, 250); cr.classList.remove("pausa"); }
  });

  function pantalla() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  }

  document.getElementById("botones").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.accion;
    if (a === "datos") abrir("datos"); else if (a === "notebooks") abrir("nb"); else if (a === "simulador") abrir("sim");
    else if (a === "crono") crono(); else if (a === "pantalla") pantalla();
    b.blur();
  });

  document.addEventListener("keydown", e => {
    const enCampo = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === "Escape") { cerrar(); return; }
    if (enCampo) return;
    const k = e.key.toLowerCase();
    if (abierta) {
      if (k === "d" && abierta === "datos") cerrar();
      else if (k === "s" && abierta === "sim") cerrar();
      else if (k === "n" && abierta === "nb") cerrar();
      return;
    }
    if (["arrowright", "pagedown", " ", "enter"].includes(k)) { e.preventDefault(); sig(); }
    else if (["arrowleft", "pageup", "backspace"].includes(k)) { e.preventDefault(); ant(); }
    else if (k === "home") ir(0, -1);
    else if (k === "end") ir(SLIDES.length - 1);
    else if (k === "f") pantalla();
    else if (k === "d") abrir("datos");
    else if (k === "s") abrir("sim");
    else if (k === "n") abrir("nb");
    else if (k === "t") crono();
    else if (k === "?" || k === "h") abrir("ayuda");
    else if (k === "r") { const n = nodos[actual]; n.innerHTML = ""; SLIDES[actual].render(n); }
    else if (/^[0-9]$/.test(k)) ir(k === "0" ? 9 : +k - 1);
  });
  // clic en la slide = siguiente (salvo en elementos interactivos)
  cont.addEventListener("click", e => {
    if (e.target.closest("button, a, input, select, .flip, .interactivo")) return;
    if (e.clientX < innerWidth * 0.15) ant(); else sig();
  });

  // arranque
  const ini = Math.max(0, Math.min(SLIDES.length - 1, (parseInt(location.hash.slice(1)) || 1) - 1));
  document.getElementById("carga").classList.add("fuera"); ir(ini);
})();
