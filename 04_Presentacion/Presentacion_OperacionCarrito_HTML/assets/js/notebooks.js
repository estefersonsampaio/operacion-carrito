// Visor de notebooks (estilo VS Code): lista a la izquierda, código a la derecha
const NOTEBOOKS = (function () {
  const NB = window.DATA_NOTEBOOKS || [];
  let caja = null, sel = 0, soloCodigo = false;

  const ETAPA = { "00": "Carga de datos", "01": "Introducción", "02": "Limpieza", "03": "Integración y EDA univariante", "05": "EDA bivariante", "06": "Hipótesis" };
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // resaltado de Python (colores del tema oscuro de VS Code)
  const KW = new Set("def class return if elif else for while in not and or is import from as with try except finally raise lambda yield pass break continue global nonlocal assert del async await".split(" "));
  const CONST = new Set(["True", "False", "None", "self"]);
  const BUILT = new Set("print len range list dict set tuple int float str bool round sorted sum min max abs zip enumerate map filter open isinstance type any all super".split(" "));
  const TOK = /(#[^\n]*)|([rRbBfFuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(@\w+)|([A-Za-z_]\w*)|(^[ \t]*[%!]\w[^\n]*)/gm;
  function py(src) {
    let out = "", last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = esc(m[0]);
      if (m[1]) out += `<span class="c-com">${t}</span>`;
      else if (m[2]) out += `<span class="c-str">${t}</span>`;
      else if (m[3]) out += `<span class="c-num">${t}</span>`;
      else if (m[4]) out += `<span class="c-fn">${t}</span>`;
      else if (m[5]) {
        const w = m[5], sig = src.slice(TOK.lastIndex).match(/^\s*\(/);
        if (KW.has(w)) out += `<span class="${/^(return|if|elif|else|for|while|try|except|finally|raise|break|continue|with|import|from|as|yield|pass)$/.test(w) ? "c-ctl" : "c-kw"}">${t}</span>`;
        else if (CONST.has(w)) out += `<span class="c-kw">${t}</span>`;
        else if (BUILT.has(w)) out += `<span class="c-bi">${t}</span>`;
        else if (sig) out += `<span class="c-fn">${t}</span>`;
        else out += `<span class="c-var">${t}</span>`;
      } else out += `<span class="c-mag">${t}</span>`;
      last = TOK.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  // markdown mínimo: títulos, negrita, cursiva, código, listas y tablas
  function md(src) {
    const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<i>$2</i>").replace(/`([^`]+)`/g, "<code>$1</code>");
    const L = src.split("\n"); let html = "", i = 0;
    while (i < L.length) {
      const l = L[i];
      if (/^\s*\|/.test(l)) {
        const filas = [];
        while (i < L.length && /^\s*\|/.test(L[i])) { if (!/^\s*\|[\s:|-]+\|\s*$/.test(L[i])) filas.push(L[i]); i++; }
        html += `<table>${filas.map(f => `<tr>${f.trim().replace(/^\||\|$/g, "").split("|").map(c => `<td>${inl(c.trim())}</td>`).join("")}</tr>`).join("")}</table>`;
        continue;
      }
      const h = l.match(/^(#{1,4})\s+(.*)/);
      if (h) html += `<div class="md-h md-h${h[1].length}">${inl(h[2])}</div>`;
      else if (/^\s*([-*]|\d+\.)\s+/.test(l)) html += `<div class="md-li">• ${inl(l.replace(/^\s*([-*]|\d+\.)\s+/, ""))}</div>`;
      else if (/^\s*(---|\*\*\*)\s*$/.test(l)) html += `<hr>`;
      else if (l.trim()) html += `<div>${inl(l)}</div>`;
      else html += `<div class="md-esp"></div>`;
      i++;
    }
    return html;
  }

  function abrir(c) { if (!caja) { caja = c; construir(); } }
  function construir() {
    caja.classList.add("vsc");
    caja.innerHTML = `
      <div class="vsc-titulo"><span class="vsc-pts"><i></i><i></i><i></i></span><span>Operación Carrito — 02_Notebooks</span><button class="cerrar" title="Cerrar (Esc)">×</button></div>
      <div class="vsc-cuerpo">
        <div class="vsc-lado"><div class="vsc-exp">EXPLORADOR</div><div class="vsc-carpeta">▾ 02_NOTEBOOKS</div><div id="vsc-lista"></div></div>
        <div class="vsc-editor">
          <div class="vsc-pestanas"><div class="vsc-pest" id="vsc-pest"></div><label class="vsc-sw"><input type="checkbox" id="vsc-solo"> Solo código</label></div>
          <div class="vsc-ruta" id="vsc-ruta"></div>
          <div class="vsc-codigo" id="vsc-codigo"></div>
        </div>
      </div>
      <div class="vsc-estado" id="vsc-estado"></div>`;
    const lista = caja.querySelector("#vsc-lista");
    NB.forEach((n, i) => {
      const it = h("div", "vsc-item", `<span class="vsc-ico ${n.tipo}">${n.tipo === "py" ? "py" : "{ }"}</span><span>${n.archivo}</span>`);
      it.title = ETAPA[n.archivo.slice(0, 2)] || "";
      it.addEventListener("click", () => ver(i));
      lista.appendChild(it);
    });
    caja.querySelector("#vsc-solo").addEventListener("change", e => { soloCodigo = e.target.checked; ver(sel); });
    ver(sel);
  }
  function ver(i) {
    sel = i; const n = NB[i];
    caja.querySelectorAll(".vsc-item").forEach((it, k) => it.classList.toggle("on", k === i));
    caja.querySelector("#vsc-pest").innerHTML = `<span class="vsc-ico ${n.tipo}">${n.tipo === "py" ? "py" : "{ }"}</span>${n.archivo}`;
    caja.querySelector("#vsc-ruta").textContent = `02_Notebooks › ${n.archivo}  ·  ${ETAPA[n.archivo.slice(0, 2)] || ""}`;
    const nc = n.celdas.filter(c => c.t === "code").length;
    caja.querySelector("#vsc-codigo").innerHTML = n.celdas.filter(c => !soloCodigo || c.t === "code").map(c => {
      if (c.t === "md") return `<div class="vsc-md">${md(c.s)}</div>`;
      const lineas = c.s.split("\n").length;
      const num = Array.from({ length: lineas }, (_, k) => k + 1).join("\n");
      return `<div class="vsc-celda">${n.tipo === "ipynb" ? `<div class="vsc-in">[${c.n ?? " "}]</div>` : ""}<pre class="vsc-num">${num}</pre><pre class="vsc-src">${py(c.s)}</pre></div>`;
    }).join("");
    caja.querySelector("#vsc-codigo").scrollTop = 0;
    caja.querySelector("#vsc-estado").innerHTML = `<span>Python</span><span>${n.tipo === "ipynb" ? `${nc} celdas de código · ${n.celdas.length - nc} de texto` : "script"}</span><span>UTF-8</span><span style="margin-left:auto">Solo lectura · sin salidas</span>`;
  }
  return { abrir };
})();
