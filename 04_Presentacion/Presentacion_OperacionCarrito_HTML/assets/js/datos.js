// Explorador de datos: bruto → limpio → integrado, antes/después, calidad y bitácora
const DATOS = (function () {
  let caja = null, pestana = "bruto";
  const BR = DATA_BRUTO, LI = DATA_LIMPIO;
  const tBruto = tablaCol(BR.muestra);
  const tLimpio = Object.fromEntries(CH.map(c => [c, tablaCol(LI.por_cadena[c].tabla)]));
  const tInteg = tablaCol(DATA_INTEGRADO);
  const NUEVAS_LIMPIO = new Set(["familia", "outlier_cesta"]);
  const NUEVAS_INTEG = new Set(tInteg.cols.filter(c => !LI.cols.includes(c)));

  const PASOS = [
    ["bruto", "1 · Bruto", "Como llegó de OpenCesta", `${fmt(BR.total_filas)} filas · ${BR.cols.length} columnas`],
    ["limpio", "2 · Limpio", "Una tabla por cadena", "45.457 filas · 19 columnas"],
    ["integrado", "3 · Integrado", "Un único dataset", `${fmt(tInteg.n)} filas · ${tInteg.cols.length} columnas`],
    ["antes", "Antes / después", "Un producto real, paso a paso", "bruto → limpio → integrado"],
    ["calidad", "Calidad", "Vacíos, filas y outliers", "qué se arregló"],
    ["bitacora", "Bitácora", "Cada cambio, con su motivo", "Mercadona y Ahorramas"]
  ];

  function abrir(c) {
    if (!caja) { caja = c; construir(); }
  }
  function construir() {
    caja.innerHTML = `
      <div class="ov-cab"><h2>Los datos</h2><div class="sub">Datos reales del proyecto, tal como están en <b>01_Datos</b> · OpenCesta (licencia ODbL), 01/09–30/11/2026</div><button class="cerrar" title="Cerrar (Esc)">×</button></div>
      <div class="tuberia">${PASOS.map((p, i) => (i === 3 ? `<div style="width:18px"></div>` : i ? `<div class="flecha">${i < 3 ? "→" : ""}</div>` : "") +
        `<div class="paso" data-p="${p[0]}"><div class="n">${p[1]}</div><div class="t">${p[2]}</div><div class="d">${p[3]}</div></div>`).join("")}</div>
      <div class="ov-cuerpo" id="dcuerpo"></div>`;
    caja.querySelectorAll(".paso").forEach(p => p.addEventListener("click", () => ver(p.dataset.p)));
    ver(pestana);
  }
  function ver(p) {
    pestana = p;
    caja.querySelectorAll(".paso").forEach(x => x.classList.toggle("sel", x.dataset.p === p));
    const cu = caja.querySelector("#dcuerpo"); cu.innerHTML = ""; tip.hide();
    ({ bruto: vBruto, limpio: vLimpio, integrado: vInteg, antes: vAntes, calidad: vCalidad, bitacora: vBitacora })[p](cu);
  }

  // ---------------------------------------------------------------- tabla virtual
  function ancho(t, c) {
    if (c === "display_name") return 330;
    if (c === "url" || c === "thumbnail") return 260;
    if (/familia|categor|subcat|motivo/.test(c)) return 210;
    if (c === "captured_at_ts") return 200;
    const ti = t.tipo(c);
    return ti === "n" ? 118 : ti === "b" ? 112 : 132;
  }
  function tabla(cont, t, { alto = 470, nuevas = new Set(), filtro = null } = {}) {
    let idx = d3.range(t.n), orden = null, asc = true;
    const anchos = t.cols.map(c => ancho(t, c)), total = d3.sum(anchos);
    const wrap = h("div", "tabla"); wrap.style.height = alto + "px";
    const th = h("div", "th"); th.style.width = total + "px";
    t.cols.forEach((c, j) => {
      const d = h("div", nuevas.has(c) ? "nueva" : "", c); d.style.width = anchos[j] + "px";
      d.title = nuevas.has(c) ? "Columna nueva en este paso · clic para ordenar" : "Clic para ordenar";
      d.onclick = () => { asc = orden === c ? !asc : true; orden = c; ordenar(); pintar(); };
      th.appendChild(d);
    });
    const cuerpo = h("div"); cuerpo.style.position = "relative"; cuerpo.style.width = total + "px";
    wrap.append(th, cuerpo); cont.appendChild(wrap);
    function ordenar() {
      if (!orden) return;
      const get = i => t.get(i, orden);
      idx.sort((a, b) => { const x = get(a), y = get(b); if (x === y) return 0; if (x === null) return 1; if (y === null) return -1; return (x < y ? -1 : 1) * (asc ? 1 : -1); });
    }
    function txt(v, c) {
      if (v === null) return null;
      if (t.tipo(c) === "b") return v ? "True" : "False";
      if (t.tipo(c) === "n") return String(v).replace(".", ",");
      return String(v);
    }
    function pintar() {
      cuerpo.style.height = (idx.length * 28) + "px";
      const top = wrap.scrollTop, i0 = Math.max(0, Math.floor(top / 28) - 5), i1 = Math.min(idx.length, i0 + Math.ceil(alto / 28) + 12);
      let html = "";
      for (let k = i0; k < i1; k++) {
        const i = idx[k];
        html += `<div class="tr" style="top:${k * 28}px;width:${total}px">`;
        t.cols.forEach((c, j) => {
          const v = txt(t.get(i, c), c);
          const cl = (v === null ? "vacio" : "") + (t.tipo(c) === "n" ? " num" : "");
          const s = v === null ? "vacío" : v.replace(/&/g, "&amp;").replace(/</g, "&lt;");
          html += `<div class="${cl}" style="width:${anchos[j]}px" title="${v === null ? "" : s.replace(/"/g, "&quot;")}">${s}</div>`;
        });
        html += "</div>";
      }
      cuerpo.innerHTML = html;
    }
    wrap.addEventListener("scroll", () => requestAnimationFrame(pintar));
    pintar();
    return {
      filtrar(fn) { idx = d3.range(t.n).filter(fn); ordenar(); wrap.scrollTop = 0; pintar(); return idx.length; },
      csv(nombre) {
        const esc = v => v === null ? "" : /[",;\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
        const lineas = [t.cols.join(",")].concat(idx.map(i => t.cols.map(c => esc(t.get(i, c))).join(",")));
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["﻿" + lineas.join("\n")], { type: "text/csv;charset=utf-8" }));
        a.download = nombre; a.click();
      }
    };
  }
  function stats(cont, items) {
    const s = h("div", "stats");
    items.forEach(([v, l]) => s.appendChild(h("div", "stat", `<b>${v}</b><span>${l}</span>`)));
    cont.appendChild(s);
  }
  function controles(cont, t, tb, { cadena = true, familia = true, outlier = true, nombre }) {
    const c = h("div", "controles");
    const busc = h("input"); busc.placeholder = "Buscar producto o SKU…";
    const sCad = h("select"); sCad.innerHTML = `<option value="">Todas las cadenas</option>` + CH.map(x => `<option value="${x}">${NOM[x]}</option>`).join("");
    const fams = familia ? [...new Set(d3.range(t.n).map(i => t.get(i, "familia")).filter(x => x))].sort() : [];
    const sFam = h("select"); sFam.innerHTML = `<option value="">Todas las familias</option>` + fams.map(x => `<option>${x}</option>`).join("");
    const lOut = h("label", "", `<input type="checkbox"> solo outliers`); lOut.style.fontSize = "15px";
    const n = h("span", "muted"); n.style.fontSize = "14.5px";
    const bcsv = h("button", "btn claro", "⬇ Exportar CSV (vista actual)");
    c.append(busc); if (cadena) c.append(sCad); if (familia) c.append(sFam); if (outlier) c.append(lOut); c.append(n, bcsv);
    bcsv.style.marginLeft = "auto";
    cont.appendChild(c);
    const aplicar = () => {
      const q = busc.value.trim().toLowerCase(), cad = sCad.value, fam = sFam.value, out = lOut.querySelector("input").checked;
      const k = tb.filtrar(i => (!q || String(t.get(i, "display_name") || "").toLowerCase().includes(q) || String(t.get(i, "sku")) === q)
        && (!cadena || !cad || t.get(i, "chain") === cad) && (!familia || !fam || t.get(i, "familia") === fam) && (!outlier || !out || t.get(i, "outlier_cesta") === 1));
      n.textContent = `${fmt(k)} filas`;
    };
    [busc, sCad, sFam, lOut].forEach(e => e.addEventListener("input", aplicar));
    bcsv.onclick = () => tb.csv(typeof nombre === "function" ? nombre() : nombre);
    aplicar();
    return { sCad };
  }

  // ---------------------------------------------------------------- 1 · bruto
  function vBruto(cu) {
    cu.appendChild(h("div", "caja-blanca", `
      <h4>¿En qué formato vinieron? <span class="chip-tema" style="margin-left:8px">Parquet</span></h4>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14.5px">
        ${["<b>OpenCesta</b><br><span class='muted'>github.com/ruvelro/opencesta</span>", "<b>1 release por día</b><br><span class='muted'>prices-2026-09-01 … 11-30</span>", "<b>prices.tar.gz</b><br><span class='muted'>un comprimido diario</span>",
          "<b>chain=…/zone=…/date=…/</b><br><span class='muted'>prices.parquet por cadena y zona</span>", "<b>00_carga_opencesta.py</b><br><span class='muted'>une los días + columna fecha</span>", "<b>bruto_&lt;cadena&gt;.parquet</b><br><span class='muted'>3 archivos · sin limpiar</span>"]
          .map((x, i) => `${i ? "<span style='color:#b5ab90;font-size:22px'>→</span>" : ""}<div style="background:var(--bg);border-radius:10px;padding:8px 12px;line-height:1.3">${x}</div>`).join("")}
      </div>
      <div class="muted" style="font-size:13.5px;margin-top:8px">Una fila = un producto en un día. 21 columnas originales de OpenCesta + <b>fecha</b>. Mercadona solo zona Madrid (mad1). Falta el 20/09 (OpenCesta no publicó) y Ahorramas empieza el 18/09.</div>`));
    const s = h("div", "stats"); s.style.marginTop = "14px";
    CH.forEach(c => { const p = BR.por_cadena[c]; s.appendChild(h("div", "stat", `<b><span class="dot" style="background:${COL[c]}"></span>${fmt(p.filas)}</b><span>filas de ${NOM[c]} · ${fmt(p.productos)} productos · ${p.dias} días</span>`)); });
    s.appendChild(h("div", "stat", `<b>${fmt(BR.total_filas)}</b><span>filas en total · ${fmt(BR.total_productos)} productos</span>`));
    cu.appendChild(s);
    cu.appendChild(h("div", "muted", `Muestra aleatoria de 200 filas por cadena (el bruto completo son 1,23 M filas). <span style="background:#FDECEA;color:#C0392B;padding:1px 6px;border-radius:4px;font-style:italic">vacío</span> = dato que no vino.`)).style.cssText = "font-size:14px;margin-bottom:8px";
    const box = h("div"); cu.appendChild(box);
    const tb = tabla(box, tBruto, { alto: 330 });
    controles(cu, tBruto, tb, { familia: false, outlier: false, nombre: "bruto_muestra.csv" });
    cu.insertBefore(cu.lastChild, box);
  }

  // ---------------------------------------------------------------- 2 · limpio
  function vLimpio(cu) {
    let cad = "mercadona";
    const seg = h("div", "seg"); seg.innerHTML = CH.map(c => `<button data-c="${c}"><span class="dot" style="background:${COL[c]}"></span>${NOM[c]}</button>`).join("");
    const top = h("div", "controles"); top.append(seg, h("span", "muted", `limpio_&lt;cadena&gt;.parquet · columnas en <span style="background:#2f5d8f;color:#fff;padding:1px 6px;border-radius:4px">azul</span> = nuevas en la limpieza`));
    cu.appendChild(top);
    const zona = h("div"); cu.appendChild(zona);
    const pinta = () => {
      seg.querySelectorAll("button").forEach(b => b.classList.toggle("sel", b.dataset.c === cad));
      zona.innerHTML = "";
      const p = LI.por_cadena[cad], t = tLimpio[cad];
      const out = d3.sum(d3.range(t.n), i => t.get(i, "outlier_cesta"));
      stats(zona, [[fmt(p.filas), "filas"], [fmt(p.productos), "productos"], ["30", "familias"], [fmt(out), "filas outlier (marcadas)"], [fmt(BR.por_cadena[cad].filas), "filas en bruto"]]);
      const box = h("div");
      const tb = tabla(box, t, { alto: 400, nuevas: NUEVAS_LIMPIO });
      controles(zona, t, tb, { cadena: false, nombre: () => `limpio_${cad}.csv` });
      zona.appendChild(box);
    };
    seg.querySelectorAll("button").forEach(b => b.onclick = () => { cad = b.dataset.c; pinta(); });
    pinta();
  }

  // ---------------------------------------------------------------- 3 · integrado
  function vInteg(cu) {
    stats(cu, [[fmt(tInteg.n), "filas"], [tInteg.cols.length, "columnas"], ["0", "duplicados"], ["564", "productos"], [NUEVAS_INTEG.size, "columnas nuevas (feature engineering)"]]);
    cu.appendChild(h("div", "muted", `integrado.parquet · columnas en <span style="background:#2f5d8f;color:#fff;padding:1px 6px;border-radius:4px">azul</span> = nuevas en la integración: ${[...NUEVAS_INTEG].join(", ")}`)).style.cssText = "font-size:13.5px;margin-bottom:8px";
    const box = h("div");
    const tb = tabla(box, tInteg, { alto: 430, nuevas: NUEVAS_INTEG });
    controles(cu, tInteg, tb, { nombre: "integrado.csv" });
    cu.appendChild(box);
  }

  // ---------------------------------------------------------------- antes / después
  function vAntes(cu) {
    const E = DATA_EJEMPLO, etapas = [["bruto", "Bruto", "bruto_ahorramas.parquet"], ["limpio", "Limpio", "limpio_ahorramas.parquet"], ["integrado", "Integrado", "integrado.parquet"]];
    cu.appendChild(h("div", "", `<div style="font-size:19px;margin-bottom:4px"><b>${E.bruto.display_name}</b> · ${NOM[E.bruto.chain]} · ${E.bruto.fecha.split("-").reverse().join("/")} · SKU ${E.bruto.sku}</div>
      <div class="muted" style="font-size:14px;margin-bottom:12px">La misma fila en los tres archivos.
      <span style="background:#FDECEA;color:#C0392B;padding:1px 6px;border-radius:4px">vacío</span>
      <span style="background:#E7F6EE;padding:1px 6px;border-radius:4px">corregido o recuperado</span>
      <span style="background:#E6EEF7;padding:1px 6px;border-radius:4px">columna nueva</span></div>`));
    const ad = h("div", "ad");
    etapas.forEach(([k, nom, arch], i) => {
      const reg = E[k], prev = i ? E[etapas[i - 1][0]] : null;
      const filas = Object.entries(reg).map(([c, v]) => {
        let cl = "";
        if (v === null) cl = "vacio";
        else if (prev && !(c in prev)) cl = "nuevo";
        else if (prev && String(prev[c]) !== String(v)) cl = "cambio";
        let s = v === null ? "vacío" : typeof v === "boolean" ? (v ? "True" : "False") : typeof v === "number" ? fmt(v, Number.isInteger(v) ? 0 : (Math.abs(v) < 10 ? 4 : 2)).replace(/,?0+$/, "") : String(v);
        if (c === "url") s = "…" + s.slice(-28);
        return `<div class="f ${cl}"><span>${c}</span><span title="${String(v)}">${s}</span></div>`;
      }).join("");
      if (i) ad.appendChild(h("div", "fl", "→"));
      ad.appendChild(h("div", "col", `<h4>${nom}</h4><div class="s">${arch} · ${Object.keys(reg).length} columnas</div>${filas}`));
    });
    cu.appendChild(ad);
  }

  // ---------------------------------------------------------------- calidad
  function vCalidad(cu) {
    const dos = h("div", "dos"); cu.appendChild(dos);
    // filas por paso
    const a = h("div", "caja-blanca", `<h4>De 1,23 M filas a 45.457: qué se quedó</h4><div class="muted" style="font-size:13.5px">Solo los 564 productos de las 30 familias comunes de la cesta. Escala logarítmica.</div>`);
    dos.appendChild(a);
    const s = d3.select(a).append("svg").attr("width", 660).attr("height", 300);
    const x = d3.scaleLog().domain([5000, 600000]).range([120, 560]);
    CH.forEach((c, i) => {
      const y0 = 30 + i * 88;
      s.append("text").attr("x", 110).attr("y", y0 + 32).attr("text-anchor", "end").attr("class", "lbl").text(NOM[c]);
      [[BR.por_cadena[c].filas, "bruto", .3], [LI.por_cadena[c].filas, "limpio", 1]].forEach(([v, l, op], k) => {
        const r = s.append("rect").attr("x", 120).attr("y", y0 + k * 30).attr("height", 24).attr("rx", 4).attr("fill", COL[c]).attr("opacity", op).attr("width", 0);
        r.transition().delay(200 + i * 150 + k * 300).duration(800).attr("width", x(v) - 120);
        s.append("text").attr("x", x(v) + 8).attr("y", y0 + k * 30 + 17).attr("font-size", 14).attr("fill", C.ink).text(`${fmt(v)} filas ${l}`);
      });
    });
    s.append("g").attr("class", "eje").attr("transform", "translate(0,288)").call(d3.axisBottom(x).tickValues([5000, 10000, 50000, 100000, 500000]).tickFormat(d => fmt(d))).select(".domain").remove();
    // vacíos por columna
    const b = h("div", "caja-blanca", `<h4>% de vacíos por columna: bruto → limpio</h4><div class="muted" style="font-size:13.5px">Pasa el ratón por una celda. Rojo = faltan muchos datos.</div>`);
    dos.appendChild(b);
    const cols = LI.cols.filter(c => BR.cols.includes(c) && !["fecha", "chain", "zone", "sku", "display_name", "url"].includes(c));
    const col = d3.scaleLinear().domain([0, 50, 100]).range(["#E7F6EE", "#F6D58A", "#E57373"]);
    const t = d3.select(b).append("svg").attr("width", 660).attr("height", 34 + cols.length * 26);
    const x0 = 150, cw = 80;
    [["Bruto", 0], ["Limpio", 3]].forEach(([n, k]) => t.append("text").attr("x", x0 + k * cw + 1.5 * cw + (k ? 20 : 0)).attr("y", 12).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", 800).attr("fill", C.ink).text(n));
    CH.forEach((c, j) => [0, 3].forEach(k => t.append("text").attr("x", x0 + (k + j) * cw + cw / 2 + (k ? 20 : 0)).attr("y", 28).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", COL[c]).attr("font-weight", 700).text(NOM[c])));
    cols.forEach((c, i) => {
      const y = 34 + i * 26;
      t.append("text").attr("x", x0 - 8).attr("y", y + 17).attr("text-anchor", "end").attr("font-size", 13).attr("fill", C.ink).text(c);
      CH.forEach((ch, j) => [[BR.por_cadena[ch].vacios[c], 0], [LI.por_cadena[ch].vacios[c], 3]].forEach(([v, k]) => {
        const r = t.append("rect").attr("x", x0 + (k + j) * cw + 1 + (k ? 20 : 0)).attr("y", y + 1).attr("width", cw - 2).attr("height", 24).attr("rx", 3).attr("fill", col(v));
        t.append("text").attr("x", x0 + (k + j) * cw + cw / 2 + (k ? 20 : 0)).attr("y", y + 17).attr("text-anchor", "middle").attr("font-size", 12.5).attr("fill", C.ink).attr("pointer-events", "none").text(fmt(v, v > 0 && v < 1 ? 1 : 0) + " %");
        conTip(r, () => `<b>${c}</b> · ${NOM[ch]} · ${k ? "limpio" : "bruto"}<br>${fmt(v, 1)} % de filas sin dato`);
      }));
    });
    cu.appendChild(h("div", "muted", `Algunos vacíos se mantienen a propósito: <b>solo se recupera un dato con evidencia</b> (por ejemplo, la marca cuando no aparece en el nombre). Outliers: 2.370 filas marcadas (5,2 %), ninguna borrada.`)).style.cssText = "font-size:14px;margin-top:12px";
  }

  // ---------------------------------------------------------------- bitácora
  function vBitacora(cu) {
    const B = DATA_BITACORA;
    stats(cu, CH.filter(c => c !== "dia").map(c => [fmt(d3.sum(B.filter(b => b.chain === c), b => b.filas)), `cambios registrados en ${NOM[c]}`]).concat([["Dia", "revisión de catálogo y atributos validada por el equipo (archivos *_revision_validado.csv)"]]));
    const w = h("div", "caja-blanca"); w.style.overflow = "auto"; w.style.maxHeight = "560px";
    w.innerHTML = `<table class="meses" style="font-size:14px"><tr><th>Cadena</th><th style="text-align:left">Columna</th><th style="text-align:left">Motivo</th><th>Filas</th><th>Productos</th><th style="text-align:left">Ejemplo</th></tr>
      ${B.map(b => `<tr><td><span class="dot" style="background:${COL[b.chain]}"></span>${NOM[b.chain]}</td><td style="text-align:left"><b>${b.columna}</b></td><td style="text-align:left;max-width:520px">${b.motivo}</td>
        <td>${fmt(b.filas)}</td><td>${fmt(b.productos)}</td><td style="text-align:left;white-space:nowrap"><span style="color:#C0392B">${b.antes === "nan" ? "vacío" : b.antes}</span> → <b>${b.despues === "nan" ? "vacío" : b.despues}</b></td></tr>`).join("")}</table>`;
    cu.appendChild(w);
  }

  return { abrir };
})();
