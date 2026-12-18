// Simulador: arma tu cesta y compara las tres cadenas (mismo método que la cesta del Informe)
const SIM = (function () {
  let caja = null, vista = "meses";
  const items = G.cesta.map((it, i) => ({ ...it, i, n: 1 }));   // n = veces la cantidad estándar (0 = fuera)
  const MESES = [["Septiembre", 8], ["Octubre", 9], ["Noviembre", 10]];
  const fechas = G.dias.map(d => new Date(d + "T12:00:00"));

  function cantTxt(it) {
    const q = it.cantidad * it.n, u = it.unidad.replace("€/", "");
    if (u === "kg" && q < 1) return fmt(q * 1000) + " g";
    if (u === "L" && q < 1) return fmt(q * 1000) + " ml";
    if (u === "lavado") return fmt(q) + " lavados";
    if (u === "ud") return fmt(q) + " ud";
    return fmt(q, q % 1 ? 1 : 0) + " " + u;
  }
  const corto = f => corta(f);

  function abrir(c) {
    if (!caja) { caja = c; construir(); }
    calcular();
  }
  function construir() {
    caja.innerHTML = `
      <div class="ov-cab"><h2>Arma tu cesta</h2><div class="sub">Elige familias y cantidades: coste en cada cadena y cómo ha cambiado de septiembre a noviembre</div><button class="cerrar" title="Cerrar (Esc)">×</button></div>
      <div class="ov-cuerpo" style="overflow:hidden">
        <div class="sim">
          <div style="display:flex;flex-direction:column;min-height:0">
            <div class="controles" style="margin-bottom:6px">
              <button class="btn claro" data-a="todas">Todas</button><button class="btn claro" data-a="ninguna">Ninguna</button>
              <button class="btn claro" data-a="desayuno">Desayuno</button><button class="btn claro" data-a="limpieza">Limpieza</button>
            </div>
            <div class="muted" style="font-size:13px;margin-bottom:6px">Clic para añadir o quitar · <b>+</b>/<b>−</b> cambia la cantidad</div>
            <div class="sim-lista" id="lista"></div>
          </div>
          <div class="sim-der">
            <div class="totales" id="totales"></div>
            <div class="frase" id="frase"></div>
            <div class="caja-blanca" style="padding:12px 16px">
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px">
                <h4 style="margin:0">¿Cuánto costaba esta cesta cada mes?</h4>
                <div class="seg" style="margin-left:auto"><button data-v="meses">Por mes</button><button data-v="dias">Día a día</button></div>
              </div>
              <svg id="simg" width="960" height="290"></svg>
            </div>
            <table class="meses" id="tmeses"></table>
            <div class="muted" style="font-size:12.5px">Coste total = precio mediano de cada familia en el periodo × cantidad estándar (como en la slide 8 y la Figura 8 del Informe). Por mes y día a día: suma de las medianas diarias de las familias elegidas, desde el 18/09 (primer día con las tres cadenas). Sin outliers.</div>
          </div>
        </div>
      </div>`;
    const L = caja.querySelector("#lista");
    items.forEach(it => {
      const f = h("div", "fam on", `<div class="ck">✓</div><div title="${it.familia}">${corto(it.familia)}</div>
        <div class="qty"><button class="btn claro" data-m="-1" style="padding:0 8px">−</button> <span>${cantTxt(it)}</span> <button class="btn claro" data-m="1" style="padding:0 8px">+</button></div>`);
      f.addEventListener("click", e => {
        const m = e.target.closest("button");
        if (m) { it.n = Math.max(0, Math.min(99, it.n + +m.dataset.m)); }
        else it.n = it.n ? 0 : 1;
        calcular();
      });
      it.el = f; L.appendChild(f);
    });
    const grupos = {
      todas: () => true, ninguna: () => false,
      desayuno: f => /leche|caf|huevo|pan |pan de|mantequilla|cacao|galleta|cereal|zumo|az[uú]car/i.test(f),
      limpieza: f => /detergente|lavavajillas|papel|suavizante|lej[ií]a/i.test(f)
    };
    caja.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { items.forEach(it => it.n = grupos[b.dataset.a](it.familia) ? 1 : 0); calcular(); });
    caja.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { vista = b.dataset.v; calcular(); });
  }

  let previo = { mercadona: 0, dia: 0, ahorramas: 0 };
  function calcular() {
    const sel = items.filter(it => it.n > 0);
    items.forEach(it => { it.el.classList.toggle("on", it.n > 0); it.el.querySelector(".qty span").textContent = it.n ? cantTxt(it) : "—"; });
    caja.querySelectorAll("[data-v]").forEach(b => b.classList.toggle("sel", b.dataset.v === vista));
    const tot = {};
    CH.forEach(c => tot[c] = d3.sum(sel, it => it.precio[c] * it.cantidad * it.n));
    // totales
    const orden = CH.slice().sort((a, b) => tot[a] - tot[b]), min = tot[orden[0]];
    const T = caja.querySelector("#totales"); T.innerHTML = "";
    CH.forEach(c => {
      const gana = sel.length && c === orden[0];
      const d = h("div", "tot" + (gana ? " gana" : ""), `${gana ? '<div class="medalla">LA MÁS BARATA</div>' : ""}
        <div class="nom"><span class="dot" style="background:${COL[c]}"></span>${NOM[c]}</div><div class="eur">0 €</div>
        <div class="dif">${!sel.length ? "&nbsp;" : gana ? "con esta cesta" : `+${eur(tot[c] - min)} (+${fmt((tot[c] / min - 1) * 100, 1)} %)`}</div>`);
      T.appendChild(d);
      contar(d.querySelector(".eur"), tot[c], { d: 2, suf: " €", desde: previo[c], dur: 600 });
    });
    previo = { ...tot };
    const F = caja.querySelector("#frase");
    if (!sel.length) F.innerHTML = "Elige al menos una familia.";
    else {
      const caro = orden[2];
      F.innerHTML = `Con estas <b>${sel.length}</b> familias, comprar en <b>${NOM[orden[0]]}</b> ahorra <b>${eur(tot[caro] - min)}</b> frente a ${NOM[caro]} (${fmt((1 - min / tot[caro]) * 100, 1)} % menos).`;
    }
    // series diarias (mismo método que el Informe: suma de familias disponibles ese día)
    const serie = {};
    CH.forEach(c => serie[c] = fechas.map((f, k) => { let s = 0, n = 0; sel.forEach(it => { const v = it.dia[c][k]; if (v !== null) { s += v * it.cantidad * it.n; n++; } }); return n ? s : null; }));
    const mes = {};
    CH.forEach(c => mes[c] = MESES.map(([, m]) => d3.mean(serie[c].filter((v, k) => fechas[k].getMonth() === m && v !== null))));
    tablaMeses(mes, sel.length);
    if (vista === "meses") grafMeses(mes, sel.length); else grafDias(serie, sel.length);
  }

  function tablaMeses(mes, n) {
    const tb = caja.querySelector("#tmeses");
    if (!n) { tb.innerHTML = ""; return; }
    tb.innerHTML = `<tr><th>Cadena</th>${MESES.map(m => `<th>${m[0]}</th>`).join("")}<th>Sep → Nov</th><th>¿Cuánto más pagas ahora?</th></tr>` +
      CH.map(c => {
        const [a, , z] = mes[c], d = z - a, p = (z / a - 1) * 100;
        const cl = Math.abs(p) < 0.05 ? "" : p > 0 ? "sube" : "baja";
        return `<tr><td><span class="dot" style="background:${COL[c]}"></span><b>${NOM[c]}</b></td>${mes[c].map(v => `<td>${eur(v)}</td>`).join("")}
          <td class="${cl}">${p > 0 ? "▲ +" : p < 0 ? "▼ " : ""}${fmt(p, 1)} %</td><td class="${cl}">${d > 0 ? "+" : ""}${eur(d)} ${d > 0 ? "más" : d < 0 ? "menos" : ""}</td></tr>`;
      }).join("");
  }

  function grafMeses(mes, n) {
    const s = d3.select(caja).select("#simg"); s.selectAll("*").remove();
    if (!n) return;
    const W = 960, H = 290, x0 = d3.scaleBand().domain(MESES.map(m => m[0])).range([60, W - 20]).padding(.22);
    const x1 = d3.scaleBand().domain(CH).range([0, x0.bandwidth()]).padding(.08);
    const y = d3.scaleLinear().domain([0, d3.max(CH, c => d3.max(mes[c])) * 1.15]).nice().range([H - 30, 14]);
    s.append("g").attr("class", "grid").attr("transform", "translate(60,0)").call(d3.axisLeft(y).ticks(5).tickSize(-(W - 80)).tickFormat(""));
    s.append("g").attr("class", "eje").attr("transform", "translate(60,0)").call(d3.axisLeft(y).ticks(5).tickFormat(d => fmt(d) + " €"));
    s.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 30})`).call(d3.axisBottom(x0)).selectAll("text").attr("font-size", 15).attr("font-weight", 700).attr("fill", C.ink);
    MESES.forEach(([m], k) => CH.forEach(c => {
      const v = mes[c][k], bx = x0(m) + x1(c);
      const r = s.append("rect").attr("x", bx).attr("width", x1.bandwidth()).attr("y", y(0)).attr("height", 0).attr("rx", 4).attr("fill", COL[c]);
      r.transition().delay(k * 120).duration(600).attr("y", y(v)).attr("height", y(0) - y(v));
      s.append("text").attr("x", bx + x1.bandwidth() / 2).attr("y", y(v) - 6).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", 700).attr("fill", C.ink).text(fmt(v, 2))
        .attr("opacity", 0).transition().delay(400 + k * 120).attr("opacity", 1);
      conTip(r, () => `<b>${NOM[c]} · ${m}</b><br>${eur(v)} (media de los días del mes)`);
    }));
  }

  function grafDias(serie, n) {
    const s = d3.select(caja).select("#simg"); s.selectAll("*").remove();
    if (!n) return;
    const W = 960, H = 290;
    const x = d3.scaleTime().domain(d3.extent(fechas)).range([60, W - 170]);
    const todos = CH.flatMap(c => serie[c].filter(v => v !== null));
    const y = d3.scaleLinear().domain([d3.min(todos) * .95, d3.max(todos) * 1.03]).nice().range([H - 30, 14]);
    s.append("g").attr("class", "grid").attr("transform", "translate(60,0)").call(d3.axisLeft(y).ticks(5).tickSize(-(W - 230)).tickFormat(""));
    s.append("g").attr("class", "eje").attr("transform", "translate(60,0)").call(d3.axisLeft(y).ticks(5).tickFormat(d => fmt(d) + " €"));
    s.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 30})`).call(d3.axisBottom(x).ticks(d3.timeWeek.every(2)).tickFormat(d3.timeFormat("%d/%m")));
    const etq = [];
    const line = c => d3.line().defined(v => v !== null).x((v, k) => x(fechas[k])).y(v => y(v))(serie[c]);
    CH.forEach(c => {
      const p = s.append("path").attr("d", line(c)).attr("fill", "none").attr("stroke", COL[c]).attr("stroke-width", 2.5);
      const L = p.node().getTotalLength();
      p.attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L).transition().duration(1200).attr("stroke-dashoffset", 0);
      const ult = serie[c].length - 1 - serie[c].slice().reverse().findIndex(v => v !== null);
      const pri = serie[c].findIndex(v => v !== null);
      etq.push({ c, y: y(serie[c][ult]) + 5, t: null });
      etq[etq.length - 1].t = s.append("text").attr("x", W - 162).attr("font-size", 13.5).attr("font-weight", 700).attr("fill", C.ink)
        .text(`${NOM[c]} ${serie[c][ult] >= serie[c][pri] ? "+" : ""}${fmt((serie[c][ult] / serie[c][pri] - 1) * 100, 1)} %`);
    });
    // etiquetas sin solaparse
    etq.sort((a, b) => a.y - b.y).forEach((e, i, A) => { if (i && e.y - A[i - 1].y < 18) e.y = A[i - 1].y + 18; e.t.attr("y", e.y); });
    // cursor
    const cur = s.append("line").attr("y1", 14).attr("y2", H - 30).attr("stroke", C.muted).attr("stroke-dasharray", "3 3").attr("opacity", 0);
    s.append("rect").attr("x", 60).attr("y", 14).attr("width", W - 230).attr("height", H - 44).attr("fill", "transparent")
      .on("mousemove", ev => {
        const [mx] = d3.pointer(ev), f = x.invert(mx), k = d3.bisector(d => d).center(fechas, f);
        cur.attr("x1", x(fechas[k])).attr("x2", x(fechas[k])).attr("opacity", 1);
        tip.show(`<b>${d3.timeFormat("%d/%m/%Y")(fechas[k])}</b><br>` + CH.map(c => `<span class="dot" style="background:${COL[c]}"></span>${NOM[c]}: ${serie[c][k] === null ? "—" : eur(serie[c][k])}`).join("<br>"), ev);
      })
      .on("mouseleave", () => { cur.attr("opacity", 0); tip.hide(); });
  }

  return { abrir };
})();
