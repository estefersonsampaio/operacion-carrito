// Las 10 slides (contenido validado de la v7) con gráficos vivos
const T = 900; // duración base de las animaciones

function cab(el, paso, tema, titulo) {
  el.innerHTML += `<div class="kicker ent" data-d="0">${paso}<span class="tema">${tema}</span></div>
    <h1 class="titulo ent" data-d="80">${titulo}</h1>`;
}
function svgEn(cont, w, hh) {
  return d3.select(cont).append("svg").attr("width", w).attr("height", hh).attr("viewBox", `0 0 ${w} ${hh}`);
}
const fx = (x, d) => fmt(x, d);

// ---------- marco común de un boxplot horizontal-vertical
function boxplot(g, x, y, ancho, d, color, delay) {
  const b = g.append("g").attr("class", "interactivo");
  b.append("line").attr("x1", x).attr("x2", x).attr("y1", y(d.med)).attr("y2", y(d.med)).attr("stroke", "#5b6560").attr("stroke-width", 1.6)
    .transition().delay(delay).duration(T).attr("y1", y(d.hi)).attr("y2", y(d.lo));
  [d.hi, d.lo].forEach(v => b.append("line").attr("x1", x - ancho / 4).attr("x2", x + ancho / 4).attr("y1", y(d.med)).attr("y2", y(d.med))
    .attr("stroke", "#5b6560").attr("stroke-width", 1.6).transition().delay(delay).duration(T).attr("y1", y(v)).attr("y2", y(v)));
  b.append("rect").attr("x", x - ancho / 2).attr("width", ancho).attr("y", y(d.med)).attr("height", 0).attr("rx", 4)
    .attr("fill", color).attr("stroke", "#3d4842").attr("stroke-width", 1.2)
    .transition().delay(delay).duration(T).attr("y", y(d.q3)).attr("height", y(d.q1) - y(d.q3));
  b.append("line").attr("x1", x - ancho / 2).attr("x2", x + ancho / 2).attr("y1", y(d.med)).attr("y2", y(d.med)).attr("stroke", "#fff").attr("stroke-width", 3)
    .attr("opacity", 0).transition().delay(delay + T).attr("opacity", 1);
  b.append("path").attr("d", d3.symbol(d3.symbolDiamond, 90)).attr("transform", `translate(${x},${y(d.media)})`).attr("fill", "#fff").attr("stroke", "#1E2A24").attr("stroke-width", 1.4)
    .attr("opacity", 0).transition().delay(delay + T).attr("opacity", 1);
  b.append("rect").attr("x", x - ancho / 2 - 6).attr("width", ancho + 12).attr("y", y(d.hi)).attr("height", y(d.lo) - y(d.hi)).attr("fill", "transparent");
  return b;
}

const SLIDES = [
  // ============================================================== 1 · PORTADA
  {
    etapa: 0,
    render(el) {
      el.innerHTML = `
      <div style="position:absolute;left:80px;top:60px;width:820px">
        <div class="kicker ent" data-d="0" style="color:#3B6FA8">Fundamentos de Análisis y Preprocesamiento de Datos</div>
        <div class="ent" data-d="1500" style="font-size:112px;font-weight:800;line-height:1;margin-top:70px;letter-spacing:-.02em">Operación</div>
        <div class="ent" data-d="1700" style="font-size:112px;font-weight:800;line-height:1.05;color:var(--merc);letter-spacing:-.02em">Carrito</div>
        <div class="ent" data-d="2000" style="font-size:34px;font-style:italic;margin-top:22px;color:var(--dark)">¿Dónde sale más barata la compra en Madrid?</div>
        <div class="ent fila" data-d="2300" style="gap:16px;margin-top:40px">
          ${CH.map(c => `<div style="background:var(--dark);color:#fff;border-radius:12px;padding:12px 26px;font-size:21px;font-weight:700"><span class="dot" style="background:${COL[c]};width:15px;height:15px"></span>${NOM[c]}</div>`).join("")}
        </div>
        <div class="ent" data-d="2600" style="margin-top:96px;font-size:18px;color:var(--dark)">Esteferson Sampaio · Eduardo Escobar · Alexa Franco · Gabriela Veriato · Gabriel Moya</div>
        <div class="ent" data-d="2700" style="margin-top:8px;font-size:15px;color:var(--muted)">Máster en Big Data y Business Intelligence · Datos: OpenCesta (ODbL), 01/09–30/11/2026</div>
      </div>
      <div class="card dark ent" data-d="2400" style="position:absolute;right:80px;top:56px;width:500px;height:760px;padding:34px 34px">
        <div style="font-size:27px;font-weight:800;margin-bottom:30px">5 preguntas</div>
        ${["¿Qué cadena es más barata?", "¿Compensa la marca blanca?", "¿El formato grande sale más barato?", "¿Cuánto cuesta la misma cesta?", "¿Qué ha subido desde septiembre?"]
          .map((q, i) => `<div class="ent" data-d="${2700 + i * 220}" style="display:flex;align-items:center;gap:20px;margin-bottom:38px;font-size:22px">
            <div style="width:50px;height:50px;border-radius:50%;background:var(--blue);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:21px;flex:none">${i + 1}</div>${q}</div>`).join("")}
      </div>
      <svg id="carrito" viewBox="0 0 1600 900" style="position:absolute;inset:0;pointer-events:none"></svg>`;
      aparecer(el);
      // carrito que entra rodando y recoge los productos de las tres cadenas
      const s = d3.select(el).select("#carrito");
      const car = s.append("g").attr("transform", "translate(-260,560)");
      const cuerpo = car.append("g");
      cuerpo.append("path").attr("d", "M0 0 L36 0 L62 120 L214 120 L238 30 L48 30").attr("fill", "none").attr("stroke", C.ink).attr("stroke-width", 9).attr("stroke-linejoin", "round").attr("stroke-linecap", "round");
      cuerpo.append("path").attr("d", "M58 64 L226 64 M66 96 L218 96 M100 30 L108 120 M150 30 L152 120 M196 30 L190 120").attr("stroke", C.ink).attr("stroke-width", 3).attr("opacity", .35);
      const ruedas = [80, 196].map(x => car.append("g").attr("transform", `translate(${x},152)`));
      ruedas.forEach(r => { r.append("circle").attr("r", 17).attr("fill", C.ink); r.append("line").attr("x1", -10).attr("x2", 10).attr("stroke", "#fff").attr("stroke-width", 3); });
      const cajas = CH.map((c, i) => s.append("rect").attr("x", 920 + i * 70).attr("y", -80).attr("width", 46).attr("height", 52).attr("rx", 8).attr("fill", COL[c]));
      car.transition().duration(1300).ease(d3.easeCubicOut).attr("transform", "translate(560,560)")
        .on("end", () => {
          cajas.forEach((b, i) => b.transition().delay(i * 120).duration(650).ease(d3.easeBounceOut)
            .attr("x", 560 + 70 + i * 52).attr("y", 560 + 34 - i * 6));
          setTimeout(() => {
            const todo = s.selectAll("rect").nodes().concat([car.node()]);
            car.transition().duration(1300).ease(d3.easeCubicIn).attr("transform", "translate(1800,560)");
            cajas.forEach((b, i) => b.transition().duration(1300).ease(d3.easeCubicIn).attr("x", 1800 + 70 + i * 52));
          }, 1100);
        });
      ruedas.forEach(r => r.select("line").transition().duration(3700).ease(d3.easeLinear).attrTween("transform", () => t => `rotate(${t * 1440})`));
    }
  },

  // ============================================================== 2 · DATOS
  {
    etapa: 1,
    render(el) {
      cab(el, "Paso 01 · Esteferson", "Datos y organización", "Datos públicos, diarios y con licencia abierta");
      el.innerHTML += `
      <div class="fila" style="gap:28px">
        <div class="card ent" style="flex:1"><div class="kpi-v" id="k1">0</div><div class="kpi-l">observaciones de precio en bruto</div></div>
        <div class="card ent" style="flex:1"><div class="kpi-v"><span id="k2">0</span> días</div><div class="kpi-l">del 01/09 al 30/11/2026, un archivo por día</div></div>
        <div class="card ent" style="flex:1"><div class="kpi-v">3 cadenas</div><div class="kpi-l">Mercadona (zona Madrid), Dia y Ahorramas</div></div>
      </div>
      <div class="ent interactivo" style="margin:34px 0 0;display:flex;align-items:center;gap:18px">
        <div style="font-size:15px;color:var(--muted);width:120px;line-height:1.3">un archivo<br>por día</div>
        <svg id="calendario" width="1320" height="66"></svg>
      </div>
      <div class="ent" style="font-size:24px;font-weight:800;margin:40px 0 16px">Cómo nos organizamos: un rol por etapa</div>
      <div class="fila" id="roles" style="gap:0;align-items:stretch"></div>
      <div class="ent nota" style="margin-top:40px;font-size:19px"><b style="color:var(--blue)">Por qué OpenCesta:</b> el scraping propio no era viable (Mercadona lo prohíbe en su robots.txt y Dia bloquea las peticiones). OpenCesta publica los precios diarios bajo licencia abierta.
        <button class="btn" style="margin-left:14px;font-size:14px;padding:6px 14px" onclick="DECK.abrir('datos')">Ver los datos en bruto →</button></div>`;
      const roles = [["Limpieza", "Eduardo y Alexa"], ["Integración y EDA univariante", "Gabriela"], ["EDA bivariante e hipótesis", "Gabriel"], ["Coordinación, Informe y presentación", "Esteferson"]];
      const R = el.querySelector("#roles");
      roles.forEach((r, i) => {
        if (i) R.appendChild(h("div", "ent", `<div style="display:flex;align-items:center;height:100%;padding:0 10px;font-size:30px;color:#b5ab90">→</div>`));
        R.appendChild(h("div", "card ent", `<div style="font-size:23px;font-weight:700;min-height:64px">${r[0]}</div><div style="color:var(--blue);font-weight:700;font-size:21px;margin-top:14px">${r[1]}</div>`));
        R.lastChild.style.flex = "1";
      });
      aparecer(el);
      contar(el.querySelector("#k1"), 1.23, { d: 2, suf: " M", delay: 300, dur: 1600 });
      contar(el.querySelector("#k2"), 90, { delay: 300, dur: 1600 });
      // 91 días del calendario: el 20/09 no se publicó; Ahorramas empieza el 18/09
      const s = d3.select(el).select("#calendario");
      const ini = new Date(2026, 8, 1), dias = d3.range(91).map(i => new Date(2026, 8, 1 + i));
      const w = 1320 / 91;
      s.selectAll("rect").data(dias).join("rect")
        .attr("x", (d, i) => i * w).attr("y", 16).attr("width", w - 3).attr("height", 46).attr("rx", 3)
        .attr("fill", d => d.getMonth() === 8 && d.getDate() === 20 ? "#E8C9C5" : ["#9CC3A9", "#7FA7CF", "#C9A86A"][d.getMonth() - 8])
        .attr("opacity", 0).transition().delay((d, i) => 500 + i * 16).duration(200).attr("opacity", 1);
      ["Septiembre", "Octubre", "Noviembre"].forEach((m, k) => s.append("text").attr("x", [0, 30, 61][k] * w).attr("y", 11).attr("font-size", 14).attr("fill", C.muted).attr("font-weight", 700).text(m));
      conTip(s.selectAll("rect"), d => {
        const f = d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" });
        if (d.getMonth() === 8 && d.getDate() === 20) return `<b>${f}</b> · OpenCesta no publicó este día`;
        return `<b>${f}</b> · un archivo diario de OpenCesta` + (d < new Date(2026, 8, 18) ? "<br>(Ahorramas empieza el 18/09)" : "");
      });
    }
  },

  // ============================================================== 3 · LIMPIEZA
  {
    etapa: 2,
    render(el) {
      cab(el, "Paso 02 · Eduardo y Alexa", "Limpieza", "Limpieza: una cesta comparable de 30 familias");
      el.innerHTML += `
      <div class="fila" style="gap:28px">
        <div class="card ent" style="width:690px;padding:20px 28px 16px">
          <div class="kpi-v"><span id="kp">16.166</span> <span style="color:var(--muted);font-weight:600;font-size:40px">→</span> <span id="kc" style="opacity:.15">564</span></div>
          <div class="kpi-l">productos en bruto → productos de la cesta</div>
          <svg id="embudo" width="634" height="118" style="margin-top:8px"></svg>
        </div>
        <div class="card ent" style="flex:1"><div class="kpi-v" id="kf">0</div><div class="kpi-l">filas listas para integrar: 12.906 de Mercadona, 20.775 de Dia y 11.776 de Ahorramas</div></div>
      </div>
      <div class="fila" style="gap:28px;margin-top:44px">
        <div style="width:690px">
          <div class="ent" style="font-size:22px;font-weight:800;margin-bottom:14px">Las mismas reglas en las tres cadenas</div>
          ${["Unidades comunes: kg, L, ud, docena, lavado", "Solo se recupera un dato con evidencia", "Peso neto o escurrido, nunca el bruto", "Outliers marcados, no borrados", "Mismo esquema de salida: 19 columnas"]
            .map(r => `<div class="ent" style="display:flex;gap:16px;align-items:center;font-size:23px;margin-bottom:22px"><span style="width:34px;height:34px;border-radius:50%;background:var(--merc);color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px;flex:none">✓</span>${r}</div>`).join("")}
        </div>
        <div style="flex:1" class="ent">
          <svg id="outl" width="722" height="300"></svg>
          <div class="nota" style="margin-left:14px;max-width:690px">Outliers por Tukey dentro de cada familia y unidad: <b>2.370 filas (5,2 %)</b>, ninguna eliminada</div>
        </div>
      </div>`;
      aparecer(el);
      contar(el.querySelector("#kf"), 45457, { delay: 400, suf: " filas" });
      // embudo: cada cadena encoge de sus productos en bruto a los de la cesta (misma escala)
      const B = DATA_BRUTO.por_cadena, cesta = { mercadona: 146, dia: 254, ahorramas: 164 };
      const s = d3.select(el).select("#embudo");
      const x = d3.scaleLinear().domain([0, 6664]).range([0, 430]);
      CH.forEach((c, i) => {
        const y = i * 38 + 4;
        s.append("text").attr("x", 0).attr("y", y + 20).attr("font-size", 15).attr("font-weight", 700).attr("fill", C.ink).text(NOM[c]);
        s.append("rect").attr("x", 108).attr("y", y + 4).attr("height", 22).attr("rx", 4).attr("width", x(B[c].productos)).attr("fill", COL[c]).attr("opacity", .9)
          .transition().delay(1300 + i * 150).duration(1400).ease(d3.easeCubicInOut).attr("width", x(cesta[c]));
        const t = s.append("text").attr("x", 108 + x(B[c].productos) + 8).attr("y", y + 21).attr("font-size", 15).attr("fill", C.ink).attr("font-weight", 600).text(fmt(B[c].productos));
        t.transition().delay(1300 + i * 150).duration(1400).ease(d3.easeCubicInOut).attr("x", 108 + x(cesta[c]) + 8)
          .tween("text", function () { const it = d3.interpolate(B[c].productos, cesta[c]); return u => this.textContent = fmt(B[c].productos) + " → " + fmt(Math.round(it(u))); });
      });
      const kp = el.querySelector("#kp"), kc = el.querySelector("#kc");
      setTimeout(() => { kc.style.transition = "opacity .8s"; kc.style.opacity = 1; }, 2600);
      // outliers por cadena
      const o = d3.select(el).select("#outl"), xo = d3.scaleLinear().domain([0, 10]).range([120, 560]), BY = 246;
      o.append("g").attr("class", "grid").attr("transform", `translate(0,${BY})`).call(d3.axisBottom(xo).ticks(5).tickSize(-236).tickFormat(""));
      o.append("g").attr("class", "eje").attr("transform", `translate(0,${BY})`).call(d3.axisBottom(xo).ticks(5).tickFormat(d => d));
      o.append("text").attr("x", 340).attr("y", 286).attr("text-anchor", "middle").attr("font-size", 14).attr("fill", C.muted).text("% de filas de la cesta marcadas como outlier");
      G.outliers.forEach((d, i) => {
        const y = 22 + i * 76;
        o.append("text").attr("x", 110).attr("y", y + 30).attr("text-anchor", "end").attr("class", "lbl").text(NOM[d.chain]);
        const r = o.append("rect").attr("x", 120).attr("y", y + 4).attr("height", 46).attr("rx", 4).attr("width", 0).attr("fill", COL[d.chain]).attr("class", "interactivo");
        r.transition().delay(900 + i * 200).duration(T).attr("width", xo(d.pct) - 120);
        o.append("text").attr("x", xo(d.pct) + 10).attr("y", y + 33).attr("font-size", 16).attr("fill", C.ink).attr("font-weight", 600)
          .text(`${fmt(d.filas)} filas (${fx(d.pct, 1)} %)`).attr("opacity", 0).transition().delay(1500 + i * 200).attr("opacity", 1);
        conTip(r.datum(d), d => `<b>${NOM[d.chain]}</b><br>${fmt(d.filas)} de ${fmt(G.filas_limpias[d.chain])} filas marcadas (${fx(d.pct, 1)} %)<br>Se quedan en los datos con <i>outlier_cesta = True</i>`);
      });
    }
  },

  // ============================================================== 4 · LA CESTA
  {
    etapa: 2,
    render(el) {
      cab(el, "Paso 02 · Eduardo y Alexa", "Limpieza", "La cesta: 30 familias presentes en las tres cadenas");
      el.innerHTML += `
      <div class="fila" style="gap:28px">
        ${CH.map(c => `<div class="card ent" style="flex:1;display:flex;align-items:center;gap:16px;padding:16px 26px">
          <span class="dot" style="background:${COL[c]};width:22px;height:22px"></span><span style="font-size:24px;font-weight:800">${NOM[c]}</span>
          <span class="kpi-v" style="font-size:38px;margin-left:auto" data-n="${{ mercadona: 146, dia: 254, ahorramas: 164 }[c]}">0</span><span class="muted" style="font-size:17px">productos</span></div>`).join("")}
      </div>
      <div class="ent interactivo" style="margin-top:20px"><svg id="heat" width="1440" height="560"></svg></div>`;
      aparecer(el);
      el.querySelectorAll("[data-n]").forEach((e, i) => contar(e, +e.dataset.n, { delay: 300 + i * 150 }));
      const s = d3.select(el).select("#heat");
      const col = d3.scaleLinear().domain([0, Math.log1p(48)]).range(["#EEF4FB", "#2a78d6"]);
      const datos = G.sku_familia;
      [0, 1].forEach(h2 => {
        const g = s.append("g").attr("transform", `translate(${h2 * 735},0)`);
        const cw = 150, ch = 32, x0 = 260;
        CH.forEach((c, j) => g.append("text").attr("x", x0 + j * cw + cw / 2).attr("y", 20).attr("text-anchor", "middle").attr("font-size", 16).attr("font-weight", 700).attr("fill", C.ink).text(NOM[c]));
        datos.slice(h2 * 15, h2 * 15 + 15).forEach((d, i) => {
          const y = 32 + i * ch;
          g.append("text").attr("x", x0 - 12).attr("y", y + ch / 2 + 5).attr("text-anchor", "end").attr("font-size", 15.5).attr("fill", C.ink).text(`${h2 * 15 + i + 1}. ${corta(d.familia)}`);
          CH.forEach((c, j) => {
            const v = d[c];
            const r = g.append("rect").attr("x", x0 + j * cw + 1).attr("y", y + 1).attr("width", cw - 2).attr("height", ch - 2).attr("fill", "#F6F1E4").datum({ ...d, c, v });
            r.transition().delay(400 + (h2 * 15 + i) * 35 + j * 60).duration(450).attr("fill", col(Math.log1p(v)));
            g.append("text").attr("x", x0 + j * cw + cw / 2).attr("y", y + ch / 2 + 5).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", 600)
              .attr("fill", v >= 15 ? "#fff" : C.ink).attr("pointer-events", "none").text(v).attr("opacity", 0)
              .transition().delay(600 + (h2 * 15 + i) * 35 + j * 60).attr("opacity", 1);
            conTip(r, d => `<b>${d.familia}</b><br>${NOM[d.c]}: <b>${d.v}</b> producto${d.v > 1 ? "s" : ""} distinto${d.v > 1 ? "s" : ""}`);
          });
        });
      });
    }
  },

  // ============================================================== 5 · INTEGRACIÓN
  {
    etapa: 3,
    render(el) {
      cab(el, "Gabriela", "Integración y feature engineering", "Mismo producto, misma unidad: precios comparables");
      const filas = [["€/kg", "22: arroz, legumbres, pollo, fruta, café…", 21682], ["€/L", "5: aceites, agua, leche, lavavajillas", 16075], ["€/ud", "Huevos (€/docena ÷ 12), papel, cebolla tierna", 4837], ["€/lavado", "Detergente para ropa", 2863]];
      const E = DATA_EJEMPLO.integrado;
      el.innerHTML += `
      <div class="fila" style="gap:34px">
        <div style="width:900px">
          <div class="ent" style="display:grid;grid-template-columns:150px 1fr 130px;background:var(--ink);color:#fff;font-weight:700;font-size:18px;border-radius:12px 12px 0 0;padding:13px 20px"><div>Unidad</div><div>Familias</div><div style="text-align:right">Filas</div></div>
          ${filas.map((f, i) => `<div class="ent" style="display:grid;grid-template-columns:150px 1fr 130px;font-size:21px;padding:27px 20px;border-bottom:1px solid #E3DBC7;background:${i % 2 ? "transparent" : "rgba(237,229,209,.5)"}">
            <div style="font-weight:800">${f[0]}</div><div>${f[1]}</div><div style="text-align:right;font-variant-numeric:tabular-nums" data-n="${f[2]}">0</div></div>`).join("")}
          <div class="ent nota" style="font-style:italic;margin-top:16px;font-size:18px">Un €/kg nunca se compara con un €/L: cada precio se compara solo dentro de su unidad.</div>
          <div class="ent card interactivo" style="margin-top:18px;background:#fff;display:flex;align-items:center;gap:22px;padding:16px 22px">
            <div class="chip-tema" style="margin:0">Ejemplo real</div>
            <div style="font-size:17px;flex:1"><b>${E.display_name}</b> · ${NOM[E.chain]}, ${E.fecha.split("-").reverse().join("/")}</div>
            <div style="font-size:20px;white-space:nowrap"><b>${eur(E.unit_price)}</b> ÷ ${fmt(E.unit_size)} ud = <b style="color:var(--blue)">${fmt(E.precio_comparacion, 2)} ${E.unidad_comparacion}</b></div>
          </div>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;gap:22px">
          ${[[30, "familias comunes", "presentes en las tres cadenas: la base de la comparación"], [13, "variables nuevas", "marca propia, formato por tamaño, variación de precio sep → nov…"], [32, "columnas · 0 duplicados", "un único dataset para todo el análisis"]]
            .map(k => `<div class="card ent" style="display:flex;gap:22px;align-items:center;flex:1"><div class="kpi-v" style="width:80px" data-k="${k[0]}">0</div><div><div style="font-size:21px;font-weight:800">${k[1]}</div><div class="kpi-l" style="font-size:16px">${k[2]}</div></div></div>`).join("")}
        </div>
      </div>`;
      aparecer(el);
      el.querySelectorAll("[data-n]").forEach((e, i) => contar(e, +e.dataset.n, { delay: 400 + i * 120 }));
      el.querySelectorAll("[data-k]").forEach((e, i) => contar(e, +e.dataset.k, { delay: 700 + i * 200, dur: 1000 }));
    }
  },

  // ============================================================== 6 · EDA UNIVARIANTE
  {
    etapa: 4,
    render(el) {
      cab(el, "Paso 03 · Gabriela", "EDA univariante", "Precios asimétricos: por eso usamos la mediana");
      el.innerHTML += `
      <div class="fila" style="gap:30px">
        <div class="ent interactivo"><svg id="hist" width="1060" height="620"></svg></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:20px">
          <div class="card ent" style="flex:1"><div class="kpi-v" style="font-size:40px;white-space:nowrap">42,9 % · 45,3 %</div><div class="kpi-l" style="font-size:17px">filas de marca propia y de fabricante (11,8 % sin marca)</div></div>
          <div class="card ent" style="flex:1"><div class="kpi-v" style="font-size:40px" id="k47">0 %</div><div class="kpi-l" style="font-size:17px">de los 90 grupos de familia subió de septiembre a noviembre</div></div>
          <div class="card ent" style="flex:1"><div class="kpi-v" style="font-size:40px">1,4 %</div><div class="kpi-l" style="font-size:17px">filas con descuento, todas de Dia: no sirve para comparar</div></div>
        </div>
      </div>`;
      aparecer(el);
      contar(el.querySelector("#k47"), 47, { suf: " %", delay: 900 });
      const s = d3.select(el).select("#hist");
      const W = 510, H = 290;
      G.hist.forEach((hh, k) => {
        const g = s.append("g").attr("transform", `translate(${(k % 2) * (W + 40)},${Math.floor(k / 2) * (H + 20)})`);
        const e = hh.edges, bins = hh.counts.map((n, i) => ({ x0: e[i], x1: e[i + 1], n }));
        const x = d3.scaleLinear().domain([e[0], e[e.length - 1]]).range([46, W - 10]).nice();
        const y = d3.scaleLinear().domain([0, d3.max(hh.counts)]).range([H - 40, 30]).nice();
        g.append("g").attr("class", "grid").attr("transform", "translate(46,0)").call(d3.axisLeft(y).ticks(4).tickSize(-(W - 56)).tickFormat(""));
        g.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 40})`).call(d3.axisBottom(x).ticks(5).tickFormat(d => fmt(d, (String(+d.toFixed(4)).split(".")[1] || "").length)));
        g.append("g").attr("class", "eje").attr("transform", "translate(46,0)").call(d3.axisLeft(y).ticks(4).tickFormat(d => fmt(d)));
        g.append("text").attr("x", 52).attr("y", 18).attr("font-size", 19).attr("font-weight", 800).attr("fill", C.ink).text(hh.u);
        g.selectAll(".b").data(bins).join("rect").attr("class", "b")
          .attr("x", d => x(d.x0) + .5).attr("width", d => Math.max(1, x(d.x1) - x(d.x0) - 1.5)).attr("y", H - 40).attr("height", 0).attr("fill", "#4B5D73")
          .transition().delay((d, i) => 300 + k * 150 + i * 18).duration(600).attr("y", d => y(d.n)).attr("height", d => H - 40 - y(d.n));
        conTip(g.selectAll(".b"), d => `${fmt(d.x0, 2)}–${fmt(d.x1, 2)} ${hh.u}<br><b>${fmt(d.n)}</b> filas`);
        // mediana y media
        const xm = x(hh.mediana);
        const lin = g.append("line").attr("x1", xm).attr("x2", xm).attr("y1", H - 40).attr("y2", H - 40).attr("stroke", "#fff").attr("stroke-width", 6);
        const lin2 = g.append("line").attr("x1", xm).attr("x2", xm).attr("y1", H - 40).attr("y2", H - 40).attr("stroke", C.mb).attr("stroke-width", 3).attr("stroke-dasharray", "7 5");
        [lin, lin2].forEach(l => l.transition().delay(1500 + k * 150).duration(700).attr("y2", 34));
        g.append("text").attr("x", xm + 8).attr("y", 50).attr("font-size", 16).attr("font-weight", 800).attr("fill", C.mb).text(`mediana ${fmt(hh.mediana, 2)}`)
          .attr("opacity", 0).transition().delay(2100 + k * 150).attr("opacity", 1);
        g.append("text").attr("x", xm + 8).attr("y", 70).attr("font-size", 14).attr("fill", C.muted).text(`media ${fmt(hh.media, 2)}`)
          .attr("opacity", 0).transition().delay(2300 + k * 150).attr("opacity", 1);
      });
      s.append("text").attr("x", 530).attr("y", 612).attr("text-anchor", "middle").attr("font-size", 15).attr("fill", C.muted).text("Precio de comparación");
    }
  },

  // ============================================================== 7 · EDA BIVARIANTE
  {
    etapa: 5,
    render(el) {
      cab(el, "Paso 04 · Gabriel", "EDA bivariante", "Formato grande y marca propia abaratan la compra");
      el.innerHTML += `
      <div class="fila" style="gap:40px">
        <div style="width:640px">
          <div class="card ent" style="padding:14px 24px"><div class="q">Peso de la marca propia</div><div class="a">Mercadona: 80,5 % del surtido</div></div>
          <div class="ent interactivo"><svg id="marca" width="640" height="470"></svg></div>
        </div>
        <div style="flex:1">
          <div class="card ent" style="padding:14px 24px"><div class="q">¿El formato grande sale más barato?</div><div class="a">Sí: −0,65 en precio por kilo</div></div>
          <div class="ent interactivo"><svg id="scat" width="760" height="470"></svg></div>
        </div>
      </div>`;
      aparecer(el);
      // barras apiladas marca blanca / fabricante
      const s = d3.select(el).select("#marca"), H = 470;
      const x = d3.scaleBand().domain(CH).range([70, 620]).padding(.38), y = d3.scaleLinear().domain([0, 100]).range([H - 50, 60]);
      s.append("g").attr("class", "grid").attr("transform", "translate(70,0)").call(d3.axisLeft(y).ticks(5).tickSize(-550).tickFormat(""));
      s.append("g").attr("class", "eje").attr("transform", "translate(70,0)").call(d3.axisLeft(y).ticks(5).tickFormat(d => d + " %"));
      s.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 50})`).call(d3.axisBottom(x).tickFormat(c => NOM[c])).selectAll("text").attr("font-size", 16).attr("font-weight", 700).attr("fill", C.ink);
      [["Marca blanca", C.mb], ["Fabricante", C.fab]].forEach((l, i) => {
        s.append("rect").attr("x", 90 + i * 160).attr("y", 20).attr("width", 16).attr("height", 16).attr("rx", 3).attr("fill", l[1]);
        s.append("text").attr("x", 112 + i * 160).attr("y", 33).attr("font-size", 15).attr("fill", C.ink).text(l[0]);
      });
      G.peso_marca.forEach((d, i) => {
        const bx = x(d.chain), bw = x.bandwidth();
        const rmb = s.append("rect").attr("x", bx).attr("width", bw).attr("y", y(0)).attr("height", 0).attr("fill", C.mb).datum(d);
        rmb.transition().delay(400 + i * 200).duration(T).attr("y", y(d.mb)).attr("height", y(0) - y(d.mb));
        const rf = s.append("rect").attr("x", bx).attr("width", bw).attr("y", y(d.mb)).attr("height", 0).attr("fill", C.fab).datum(d);
        rf.transition().delay(1300 + i * 200).duration(700).attr("y", y(100) + 2).attr("height", y(d.mb) - y(100) - 2);
        s.append("text").attr("x", bx + bw / 2).attr("y", y(d.mb / 2) + 6).attr("text-anchor", "middle").attr("font-size", 18).attr("font-weight", 800).attr("fill", "#fff").text(fx(d.mb, 1) + " %")
          .attr("opacity", 0).transition().delay(1200 + i * 200).attr("opacity", 1);
        s.append("text").attr("x", bx + bw / 2).attr("y", y(d.mb + d.fab / 2) + 6).attr("text-anchor", "middle").attr("font-size", 16).attr("font-weight", 700).attr("fill", "#334155").text(fx(d.fab, 1) + " %")
          .attr("opacity", 0).transition().delay(2000 + i * 200).attr("opacity", 1);
        conTip(rmb, d => `<b>${NOM[d.chain]}</b><br>Marca blanca: <b>${fx(d.mb, 1)} %</b> de sus productos`);
        conTip(rf, d => `<b>${NOM[d.chain]}</b><br>Fabricante: <b>${fx(d.fab, 1)} %</b> de sus productos`);
      });
      // dispersión envase vs €/kg
      const t = d3.select(el).select("#scat");
      const xs = d3.scaleLinear().domain([0, d3.max(G.scatter, d => d.x)]).nice().range([60, 740]);
      const ys = d3.scaleLinear().domain([0, d3.max(G.scatter, d => d.y)]).nice().range([H - 50, 50]);
      t.append("g").attr("class", "grid").attr("transform", "translate(60,0)").call(d3.axisLeft(ys).ticks(5).tickSize(-680).tickFormat(""));
      t.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 50})`).call(d3.axisBottom(xs).ticks(6).tickFormat(d => fmt(d)));
      t.append("g").attr("class", "eje").attr("transform", "translate(60,0)").call(d3.axisLeft(ys).ticks(5).tickFormat(d => fmt(d)));
      t.append("text").attr("x", 400).attr("y", H - 10).attr("text-anchor", "middle").attr("font-size", 15).attr("fill", C.muted).text("Tamaño del envase (kg)");
      t.append("text").attr("transform", `translate(16,${H / 2}) rotate(-90)`).attr("text-anchor", "middle").attr("font-size", 15).attr("fill", C.muted).text("Precio mediano (€/kg)");
      const activos = new Set(CH);
      const pts = t.selectAll("circle").data(G.scatter).join("circle")
        .attr("cx", d => xs(d.x)).attr("cy", ys(0)).attr("r", 0).attr("fill", d => COL[d.chain]).attr("fill-opacity", .78).attr("stroke", "#fff").attr("stroke-width", 1);
      pts.transition().delay((d, i) => 500 + i * 5).duration(700).ease(d3.easeBackOut).attr("cy", d => ys(d.y)).attr("r", 7);
      conTip(pts, d => `<b>${d.n}</b><br>${NOM[d.chain]} · envase ${fmt(d.x, 3)} kg<br>${fmt(d.y, 2)} €/kg`);
      CH.forEach((c, i) => {
        const lg = t.append("g").attr("transform", `translate(${560},${30 + i * 26})`).style("cursor", "pointer");
        lg.append("circle").attr("r", 7).attr("cx", 8).attr("cy", -5).attr("fill", COL[c]);
        lg.append("text").attr("x", 22).attr("font-size", 15).attr("fill", C.ink).text(NOM[c]);
        lg.on("click", () => {
          activos.has(c) ? activos.delete(c) : activos.add(c);
          lg.attr("opacity", activos.has(c) ? 1 : .35);
          pts.transition().duration(400).attr("r", d => activos.has(d.chain) ? 7 : 0);
        });
      });
      t.append("text").attr("x", 560).attr("y", 112).attr("font-size", 12.5).attr("fill", C.muted).text("clic en la leyenda para filtrar");
    }
  },

  // ============================================================== 8 · HIPÓTESIS 1 + CESTA
  {
    etapa: 6,
    render(el) {
      cab(el, "Gabriel", "Pruebas de hipótesis", "Mercadona es la más barata, y no es casualidad");
      el.innerHTML += `
      <div class="fila" style="gap:40px">
        <div style="width:640px">
          <div class="card ent" style="padding:14px 24px"><div class="q">¿Qué cadena es más barata?</div><div class="a">Mercadona &lt; Dia = Ahorramas</div></div>
          <div class="ent interactivo"><svg id="box" width="640" height="470"></svg></div>
        </div>
        <div style="flex:1">
          <div class="card ent" style="padding:14px 24px"><div class="q">¿Cuánto cuesta la misma cesta?</div><div class="a">Mercadona 55,94 € · resto ~76 €</div></div>
          <div class="ent interactivo"><svg id="cesta" width="760" height="470"></svg></div>
        </div>
      </div>`;
      aparecer(el);
      const s = d3.select(el).select("#box"), H = 470;
      const x = d3.scaleBand().domain(CH).range([80, 620]).padding(.45), y = d3.scaleLinear().domain([0.2, 2.1]).range([H - 60, 40]);
      s.append("g").attr("class", "grid").attr("transform", "translate(80,0)").call(d3.axisLeft(y).ticks(8).tickSize(-540).tickFormat(""));
      s.append("g").attr("class", "eje").attr("transform", "translate(80,0)").call(d3.axisLeft(y).ticks(8).tickFormat(d => fmt(d, 2)));
      s.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 60})`).call(d3.axisBottom(x).tickFormat(c => NOM[c])).selectAll("text").attr("font-size", 16).attr("font-weight", 700).attr("fill", C.ink);
      s.selectAll(".eje.n").data(G.caja_cadena).join("text").attr("x", d => x(d.chain) + x.bandwidth() / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", C.muted).text(d => `${d.n}`);
      s.append("text").attr("transform", `translate(20,${(H - 30) / 2}) rotate(-90)`).attr("text-anchor", "middle").attr("font-size", 14).attr("fill", C.muted).text("Precio relativo (1,00 = mediana de la familia)");
      s.append("line").attr("x1", 80).attr("x2", 620).attr("y1", y(1)).attr("y2", y(1)).attr("stroke", C.ink).attr("stroke-dasharray", "6 5").attr("stroke-width", 1.5);
      s.append("line").attr("x1", 92).attr("x2", 122).attr("y1", 14).attr("y2", 14).attr("stroke", C.ink).attr("stroke-dasharray", "6 5").attr("stroke-width", 1.5);
      s.append("text").attr("x", 130).attr("y", 19).attr("font-size", 14).attr("fill", C.ink).text("Mediana del mercado (1,00)");
      s.append("path").attr("d", d3.symbol(d3.symbolDiamond, 80)).attr("transform", "translate(330,14)").attr("fill", "#fff").attr("stroke", C.ink).attr("stroke-width", 1.3);
      s.append("text").attr("x", 342).attr("y", 19).attr("font-size", 14).attr("fill", C.ink).text("Media del grupo");
      G.caja_cadena.forEach((d, i) => {
        const cx = x(d.chain) + x.bandwidth() / 2;
        const b = boxplot(s, cx, y, x.bandwidth(), d, COL[d.chain], 500 + i * 250);
        conTip(b.datum(d), d => `<b>${NOM[d.chain]}</b> (${d.n} productos)<br>Mediana: <b>${fmt(d.med, 3)}</b> · media ${fmt(d.media, 3)}<br>Q1 ${fmt(d.q1, 2)} – Q3 ${fmt(d.q3, 2)}`);
        s.append("text").attr("x", cx).attr("y", y(d.q3) - 10).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", 800).attr("fill", C.ink).text(`Mediana ${fmt(d.med, 3)}`)
          .attr("opacity", 0).transition().delay(1600 + i * 250).attr("opacity", 1);
      });
      // la cesta en vivo
      const t = d3.select(el).select("#cesta"), tot = G.cesta_total;
      const xs = d3.scaleLinear().domain([0, 100]).range([150, 690]);
      t.append("g").attr("class", "grid").attr("transform", `translate(0,${H - 60})`).call(d3.axisBottom(xs).ticks(5).tickSize(-(H - 90)).tickFormat(""));
      t.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 60})`).call(d3.axisBottom(xs).ticks(5).tickFormat(d => d + " €"));
      t.append("text").attr("x", 420).attr("y", H - 18).attr("text-anchor", "middle").attr("font-size", 14).attr("fill", C.muted).text("Coste total de la cesta ponderada de 30 familias comunes (€)");
      CH.forEach((c, i) => {
        const y0 = 50 + i * 120;
        t.append("text").attr("x", 140).attr("y", y0 + 44).attr("text-anchor", "end").attr("class", "lbl").attr("font-size", 17).text(NOM[c]);
        const r = t.append("rect").attr("x", 150).attr("y", y0 + 10).attr("height", 62).attr("rx", 5).attr("width", 0).attr("fill", COL[c]).datum(c);
        r.transition().delay(900 + i * 350).duration(1500).ease(d3.easeCubicOut).attr("width", xs(tot[c]) - 150);
        const lab = t.append("text").attr("x", 160).attr("y", y0 + 50).attr("font-size", 24).attr("font-weight", 800).attr("fill", "#fff").text("0,00 €");
        lab.transition().delay(900 + i * 350).duration(1500).ease(d3.easeCubicOut).tween("text", function () { const it = d3.interpolate(0, tot[c]); return u => this.textContent = eur(it(u)); });
        const extra = c === "mercadona" ? "la más barata" : `+${fmt((tot[c] / tot.mercadona - 1) * 100, 1)} % · +${eur(tot[c] - tot.mercadona)}`;
        t.append("text").attr("x", xs(tot[c]) + 10).attr("y", y0 + 48).attr("font-size", 15).attr("font-weight", 700).attr("fill", C.ink).text(extra)
          .attr("opacity", 0).transition().delay(2400 + i * 350).attr("opacity", 1);
        conTip(r, c => `<b>${NOM[c]}</b>: ${eur(tot[c])}<br>30 familias × cantidad estándar (p. ej. 250 g de café, 15 lavados)<br><i>Pulsa S para armar tu propia cesta</i>`);
      });
    }
  },

  // ============================================================== 9 · HIPÓTESIS 2 Y 3
  {
    etapa: 6,
    render(el) {
      cab(el, "Gabriel", "Pruebas 2 y 3", "La marca blanca compensa en las tres cadenas");
      el.innerHTML += `
      <div class="fila" style="gap:40px">
        <div style="width:640px">
          <div class="card ent" style="padding:14px 24px"><div class="q">¿Compensa la marca blanca?</div><div class="a">Marca propia: −22,3 %</div></div>
          <div class="ent interactivo"><svg id="box2" width="640" height="470"></svg></div>
        </div>
        <div style="flex:1">
          <div class="card ent" style="padding:14px 24px"><div class="q">¿Qué ha subido?</div><div class="a">Sin diferencia entre cadenas</div></div>
          <div class="ent interactivo"><svg id="sub" width="760" height="470"></svg></div>
        </div>
      </div>`;
      aparecer(el);
      const s = d3.select(el).select("#box2"), H = 470;
      const x = d3.scaleBand().domain(CH).range([80, 620]).padding(.2), y = d3.scaleLinear().domain([0.2, 2.3]).range([H - 50, 50]);
      s.append("g").attr("class", "grid").attr("transform", "translate(80,0)").call(d3.axisLeft(y).ticks(8).tickSize(-540).tickFormat(""));
      s.append("g").attr("class", "eje").attr("transform", "translate(80,0)").call(d3.axisLeft(y).ticks(8).tickFormat(d => fmt(d, 2)));
      s.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 50})`).call(d3.axisBottom(x).tickFormat(c => NOM[c])).selectAll("text").attr("font-size", 16).attr("font-weight", 700).attr("fill", C.ink);
      s.append("text").attr("transform", `translate(20,${H / 2}) rotate(-90)`).attr("text-anchor", "middle").attr("font-size", 14).attr("fill", C.muted).text("Precio relativo por tipo de marca");
      [["Fabricante", C.fab], ["Marca blanca", C.mb]].forEach((l, i) => {
        s.append("rect").attr("x", 100 + i * 150).attr("y", 14).attr("width", 16).attr("height", 16).attr("rx", 3).attr("fill", l[1]);
        s.append("text").attr("x", 122 + i * 150).attr("y", 27).attr("font-size", 15).attr("fill", C.ink).text(l[0]);
      });
      G.caja_marca.forEach((d, i) => {
        const cx = x(d.chain) + x.bandwidth() * (d.marca === "fab" ? .3 : .7);
        const b = boxplot(s, cx, y, x.bandwidth() * .32, d, d.marca === "fab" ? C.fab : C.mb, 400 + i * 160);
        conTip(b.datum(d), d => `<b>${NOM[d.chain]} · ${d.marca === "fab" ? "Fabricante" : "Marca blanca"}</b> (${d.n} productos)<br>Mediana: <b>${fmt(d.med, 3)}</b> · media ${fmt(d.media, 3)}`);
      });
      // subidas por cadena (100 %)
      const t = d3.select(el).select("#sub");
      const xb = d3.scaleBand().domain(CH).range([70, 700]).padding(.38), yb = d3.scaleLinear().domain([0, 100]).range([H - 60, 50]);
      t.append("g").attr("class", "grid").attr("transform", "translate(70,0)").call(d3.axisLeft(yb).ticks(5).tickSize(-630).tickFormat(""));
      t.append("g").attr("class", "eje").attr("transform", "translate(70,0)").call(d3.axisLeft(yb).ticks(5).tickFormat(d => d + " %"));
      t.append("g").attr("class", "eje").attr("transform", `translate(0,${H - 60})`).call(d3.axisBottom(xb).tickFormat(c => NOM[c])).selectAll("text").attr("font-size", 16).attr("font-weight", 700).attr("fill", C.ink);
      [["Subió de precio (>0 %)", "linear-gradient"], ["Igual o bajó (≤0 %)", C.igual]].forEach((l, i) => {
        const g = t.append("g").attr("transform", `translate(${100 + i * 230},20)`);
        if (i === 0) CH.forEach((c, k) => g.append("rect").attr("x", k * 7).attr("width", 7).attr("height", 14).attr("fill", COL[c]));
        else g.append("rect").attr("width", 21).attr("height", 14).attr("fill", l[1]);
        g.append("text").attr("x", 28).attr("y", 12).attr("font-size", 14.5).attr("fill", C.ink).text(l[0]);
      });
      G.subidas.forEach((d, i) => {
        const p = d.subio / d.total * 100, bx = xb(d.chain), bw = xb.bandwidth();
        const r1 = t.append("rect").attr("x", bx).attr("width", bw).attr("y", yb(0)).attr("height", 0).attr("fill", COL[d.chain]).datum(d);
        r1.transition().delay(500 + i * 250).duration(T).attr("y", yb(p)).attr("height", yb(0) - yb(p));
        const r2 = t.append("rect").attr("x", bx).attr("width", bw).attr("y", yb(p)).attr("height", 0).attr("fill", C.igual).datum(d);
        r2.transition().delay(1400 + i * 250).duration(600).attr("y", yb(100) + 2).attr("height", yb(p) - yb(100) - 2);
        t.append("text").attr("x", bx + bw / 2).attr("y", yb(p / 2) + 7).attr("text-anchor", "middle").attr("font-size", 19).attr("font-weight", 800).attr("fill", "#fff").text(fx(p, 1) + " %")
          .attr("opacity", 0).transition().delay(1300 + i * 250).attr("opacity", 1);
        t.append("text").attr("x", bx + bw / 2).attr("y", yb((p + 100) / 2) + 6).attr("text-anchor", "middle").attr("font-size", 16).attr("font-weight", 700).attr("fill", "#334155").text(fx(100 - p, 1) + " %")
          .attr("opacity", 0).transition().delay(2000 + i * 250).attr("opacity", 1);
        t.append("text").attr("x", bx + bw / 2).attr("y", H - 22).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", C.muted).text(`(${d.subio}/${d.total})`);
        conTip(r1, d => `<b>${NOM[d.chain]}</b><br>${d.subio} de ${d.total} familias subieron de septiembre a noviembre`);
        conTip(r2, d => `<b>${NOM[d.chain]}</b><br>${d.total - d.subio} de ${d.total} familias quedaron igual o bajaron`);
      });
    }
  },

  // ============================================================== 10 · CONCLUSIÓN
  {
    etapa: 7,
    render(el) {
      const P = ["¿Qué cadena es más barata?", "¿Compensa la marca blanca?", "¿El formato grande sale más barato?", "¿Cuánto cuesta la misma cesta?", "¿Qué ha subido desde septiembre?"];
      const R = ["Mercadona, un 9 % por debajo de la mediana", "Sí: −22,3 % en las tres cadenas", "Sí: a mayor envase, menor precio por kilo", "55,94 € en Mercadona, ~76 € en el resto", "Subidas sin diferencia entre cadenas"];
      el.innerHTML = `
      <div style="position:absolute;left:80px;top:48px;width:860px">
        <div class="kicker ent" data-d="0">Conclusión · Equipo<span class="tema">Conclusión</span></div>
        <div class="ent" data-d="100" style="font-size:30px;font-style:italic;color:var(--blue);margin-top:60px">¿Dónde sale más barata la compra en Madrid?</div>
        <div id="final" style="opacity:0;transition:opacity .8s">
          <div style="font-size:84px;font-weight:800;line-height:1.08;margin-top:26px;color:var(--merc)">En Mercadona,</div>
          <div style="font-size:84px;font-weight:800;line-height:1.08">y con marca blanca</div>
          <div class="fila" style="gap:26px;margin-top:44px">
            <div class="card" style="flex:1"><div class="kpi-v" id="kz">20,06 €</div><div class="kpi-l">menos por la misma cesta en Mercadona que en Ahorramas</div></div>
            <div class="card" style="flex:1"><div class="kpi-v">−22,3 %</div><div class="kpi-l">eligiendo marca propia, en cualquiera de las tres cadenas</div></div>
          </div>
          <div class="nota" style="margin-top:30px"><b style="color:var(--ink)">Limitaciones:</b> solo tres meses, precios online de una zona por cadena y una cesta que depende de las cantidades elegidas.</div>
        </div>
      </div>
      <div class="card dark ent" data-d="200" style="position:absolute;right:80px;top:48px;width:540px;height:770px;padding:30px 30px">
        <div style="font-size:27px;font-weight:800;margin-bottom:8px">5 respuestas</div>
        <div class="pista" id="pista">Pulsa → o haz clic en cada pregunta para ver la respuesta</div>
        <div style="margin-top:22px">${P.map((p, i) => `<div class="flip" data-i="${i}" style="height:112px;margin-bottom:16px"><div class="flip-in">
          <div class="flip-c flip-f"><div class="nro">${i + 1}</div><div>${p}</div></div>
          <div class="flip-c flip-b"><div class="nro">${i + 1}</div><div>${R[i]}</div></div></div></div>`).join("")}</div>
      </div>`;
      aparecer(el);
      this.n = 0; this.el = el;
      el.querySelectorAll(".flip").forEach(f => f.addEventListener("click", () => {
        f.classList.toggle("girada"); this.n = el.querySelectorAll(".flip.girada").length; this.revisar();
      }));
    },
    revisar() {
      const fin = this.n >= 5;
      const f = this.el.querySelector("#final");
      if (fin && f.style.opacity !== "1") { f.style.opacity = 1; contar(this.el.querySelector("#kz"), 20.06, { d: 2, suf: " €", dur: 1200 }); }
      if (!fin) f.style.opacity = 0;
      this.el.querySelector("#pista").style.visibility = fin ? "hidden" : "visible";
    },
    paso() {
      const no = [...this.el.querySelectorAll(".flip:not(.girada)")];
      if (!no.length) return false;
      no[0].classList.add("girada"); this.n++; this.revisar(); return true;
    },
    atras() {
      const si = [...this.el.querySelectorAll(".flip.girada")];
      if (!si.length) return false;
      si[si.length - 1].classList.remove("girada"); this.n--; this.revisar(); return true;
    }
  }
];
