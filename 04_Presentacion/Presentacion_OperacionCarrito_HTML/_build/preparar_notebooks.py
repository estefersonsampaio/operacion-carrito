# Genera assets/data/notebooks.js con el código de 02_Notebooks (solo celdas, sin salidas)
# Uso: python preparar_notebooks.py <ruta 02_Notebooks> <ruta assets/data>
import sys, os, json

SRC, OUT = sys.argv[1], sys.argv[2]
OMITIR = {"00_modelo_notebook.ipynb"}  # plantilla del equipo, no es trabajo del proyecto

lista = []
for f in sorted(os.listdir(SRC)):
    ruta = os.path.join(SRC, f)
    if f in OMITIR:
        continue
    if f.endswith(".ipynb"):
        nb = json.load(open(ruta, encoding="utf-8"))
        celdas = []
        for c in nb["cells"]:
            s = "".join(c.get("source", [])).rstrip()
            if not s:
                continue
            if c["cell_type"] == "code":
                celdas.append({"t": "code", "s": s, "n": c.get("execution_count")})
            elif c["cell_type"] == "markdown":
                celdas.append({"t": "md", "s": s})
        lista.append({"archivo": f, "tipo": "ipynb", "celdas": celdas})
    elif f.endswith(".py"):
        s = open(ruta, encoding="utf-8").read().rstrip()
        lista.append({"archivo": f, "tipo": "py", "celdas": [{"t": "code", "s": s, "n": None}]})

txt = json.dumps(lista, ensure_ascii=False, separators=(",", ":"))
open(os.path.join(OUT, "notebooks.js"), "w", encoding="utf-8").write(f"window.DATA_NOTEBOOKS={txt};\n")
for n in lista:
    print(n["archivo"], len(n["celdas"]), sum(c["t"] == "code" for c in n["celdas"]))
