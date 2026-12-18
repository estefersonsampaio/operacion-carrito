# Prepara los datos de la presentación HTML (Operación Carrito) como archivos .js,
# para que funcione con doble clic (file://), sin internet y en cualquier navegador.
# Uso: python preparar_datos.py <carpeta 01_Datos> <carpeta assets/data>
import sys, json, numpy as np, pandas as pd

R, OUT = sys.argv[1].rstrip("/") + "/", sys.argv[2].rstrip("/") + "/"
CH = ["mercadona", "dia", "ahorramas"]


def js(name, obj, fname):
    s = json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    open(OUT + fname, "w", encoding="utf-8").write(f"window.{name}={s};\n")
    print(fname, round(len(s) / 1e6, 2), "MB")


def clean(v):
    if v is None or (isinstance(v, float) and np.isnan(v)) or v is pd.NA or v is pd.NaT:
        return None
    return v


def columnar(df):
    """Tabla en columnas; textos con diccionario para ocupar poco."""
    cols, data = [], {}
    for c in df.columns:
        s = df[c]
        if pd.api.types.is_datetime64_any_dtype(s):
            s = s.dt.strftime("%Y-%m-%d")
        if pd.api.types.is_bool_dtype(s) or str(s.dtype) == "boolean":
            vals = [None if pd.isna(x) else int(bool(x)) for x in s]
            data[c] = {"t": "b", "v": vals}
        elif pd.api.types.is_numeric_dtype(s):
            vals = [None if pd.isna(x) else (round(float(x), 4) if not float(x).is_integer() else int(x)) for x in s]
            data[c] = {"t": "n", "v": vals}
        else:
            s2 = [None if pd.isna(x) else str(x) for x in s.astype(object)]
            cats = sorted({x for x in s2 if x is not None})
            idx = {k: i for i, k in enumerate(cats)}
            data[c] = {"t": "s", "d": cats, "v": [None if x is None else idx[x] for x in s2]}
        cols.append(c)
    return {"n": len(df), "cols": cols, "data": data}


# ---------------------------------------------------------------- bruto
bruto = {c: pd.read_parquet(R + f"bruto/bruto_{c}.parquet") for c in CH}
B = {"total_filas": int(sum(len(b) for b in bruto.values())),
     "total_productos": int(sum(b.sku.nunique() for b in bruto.values())),
     "cols": list(bruto["dia"].columns), "por_cadena": {}, "muestra": None}
muestras = []
for c, b in bruto.items():
    B["por_cadena"][c] = {"filas": len(b), "productos": int(b.sku.nunique()), "dias": int(b.fecha.nunique()),
                          "desde": b.fecha.min().strftime("%d/%m/%Y"),
                          "vacios": {col: round(float(b[col].isna().mean() * 100), 1) for col in b.columns}}
    muestras.append(b.sample(200, random_state=7))
m = pd.concat(muestras).sort_values(["chain", "fecha"]).reset_index(drop=True)
B["muestra"] = columnar(m)
js("DATA_BRUTO", B, "bruto.js")

# ---------------------------------------------------------------- limpio
limpio = {c: pd.read_parquet(R + f"limpio/limpio_{c}.parquet") for c in CH}
L = {"cols": list(limpio["dia"].columns), "por_cadena": {}}
for c, l in limpio.items():
    l = l.sort_values(["fecha", "familia", "sku"]).reset_index(drop=True)
    L["por_cadena"][c] = {"filas": len(l), "productos": int(l.sku.nunique()),
                          "vacios": {col: round(float(l[col].isna().mean() * 100), 1) for col in l.columns},
                          "tabla": columnar(l)}
js("DATA_LIMPIO", L, "limpio.js")

# ---------------------------------------------------------------- integrado
integ = pd.read_parquet(R + "integrado/integrado.parquet")
I = columnar(integ.sort_values(["fecha", "chain", "familia", "sku"]).reset_index(drop=True))
js("DATA_INTEGRADO", I, "integrado.js")

# ---------------------------------------------------------------- antes / después (un producto real)
def ejemplo():
    cands = []
    for c in ["ahorramas", "dia"]:
        b, l = bruto[c], limpio[c]
        k = ["sku", "fecha"]
        j = l.merge(b, on=k, suffixes=("_l", "_b"))
        j = j[j.unit_size_b.isna() & j.unit_size_l.notna()]
        j = j[j.familia.str.contains("Huevos|Aceite de oliva|Leche", regex=True)]
        cands.append(j)
    j = pd.concat(cands)
    j = j[j.fecha == j.fecha.max()]
    return j.iloc[0]
e = ejemplo()
row_b = bruto[e.chain_l].query("sku == @e.sku and fecha == @e.fecha").iloc[0]
row_l = limpio[e.chain_l].query("sku == @e.sku and fecha == @e.fecha").iloc[0]
row_i = integ.query("chain == @e.chain_l and sku == @e.sku and fecha == @e.fecha").iloc[0]
tojs = lambda r: {k: clean(v.strftime("%Y-%m-%d") if hasattr(v, "strftime") else (v.item() if hasattr(v, "item") else v)) for k, v in r.items()}
js("DATA_EJEMPLO", {"bruto": tojs(row_b), "limpio": tojs(row_l), "integrado": tojs(row_i)}, "ejemplo.js")

# bitácora de limpieza (Mercadona y Ahorramas): cambios agrupados por columna y motivo
BIT = []
for c in ["mercadona", "ahorramas"]:
    b = pd.read_csv(R + f"limpio/auxiliar/bitacora_cambios_{c}.csv")
    b.columns = ["fecha", "chain", "zone", "sku", "columna", "antes", "despues", "motivo"]
    g = b.groupby(["columna", "motivo"]).agg(filas=("sku", "size"), productos=("sku", "nunique"),
                                            antes=("antes", lambda x: str(x.iloc[0])), despues=("despues", lambda x: str(x.iloc[0]))).reset_index()
    for r in g.sort_values("filas", ascending=False).itertuples():
        BIT.append({"chain": c, "columna": r.columna, "motivo": r.motivo, "filas": int(r.filas), "productos": int(r.productos),
                    "antes": r.antes, "despues": r.despues})
    print(c, "bitácora", len(b), "cambios")
js("DATA_BITACORA", BIT, "bitacora.js")

# ---------------------------------------------------------------- gráficos (mismos cálculos que los notebooks)
G = {}
# outliers por cadena (slide 3)
p = integ.groupby("chain").outlier_cesta.agg(["sum", "mean"]).loc[CH]
G["outliers"] = [{"chain": c, "pct": round(p.loc[c, "mean"] * 100, 1), "filas": int(p.loc[c, "sum"])} for c in CH]
G["filas_limpias"] = {c: len(limpio[c]) for c in CH}
# SKU por familia (slide 4)
t = integ.groupby(["familia", "chain"]).sku.nunique().unstack()[CH]
t = t.loc[t.sum(axis=1).sort_values(ascending=False).index]
G["sku_familia"] = [{"familia": f, **{c: int(t.loc[f, c]) for c in CH}} for f in t.index]
# histogramas (slide 6), 30 bins como en figs03.py
G["hist"] = []
for u in ["€/kg", "€/L", "€/ud", "€/lavado"]:
    s = integ.loc[integ.unidad_comparacion == u, "precio_comparacion"]
    cnt, edges = np.histogram(s, bins=30)
    G["hist"].append({"u": u, "mediana": round(float(s.median()), 2), "media": round(float(s.mean()), 2),
                      "n": int(len(s)), "edges": [round(float(x), 4) for x in edges], "counts": cnt.tolist()})
# SKU (sin outliers) como en 06_hipotesis
sku = (integ[~integ.outlier_cesta].groupby(["chain", "sku", "display_name", "familia", "unidad_comparacion"], dropna=False)
       .agg(precio_mediano=("precio_comparacion", "median"), es_marca_propia=("es_marca_propia", "first"),
            unit_size=("unit_size", "median")).reset_index())
sku["precio_relativo"] = sku.precio_mediano / sku.groupby(["familia", "unidad_comparacion"]).precio_mediano.transform("median")
marca = sku.dropna(subset=["es_marca_propia"]).copy()
ct = pd.crosstab(marca.chain, marca.es_marca_propia, normalize="index").loc[CH] * 100
G["peso_marca"] = [{"chain": c, "mb": round(float(ct.loc[c, True]), 1), "fab": round(float(ct.loc[c, False]), 1)} for c in CH]
kg = sku[sku.unidad_comparacion == "€/kg"]
G["scatter"] = [{"chain": r.chain, "x": round(float(r.unit_size), 3), "y": round(float(r.precio_mediano), 2), "n": r.display_name}
                for r in kg.itertuples() if pd.notna(r.unit_size)]

def caja(s):
    q1, q2, q3 = s.quantile([.25, .5, .75]); iqr = q3 - q1
    lo = s[s >= q1 - 1.5 * iqr].min(); hi = s[s <= q3 + 1.5 * iqr].max()
    return {"q1": round(q1, 3), "med": round(q2, 3), "q3": round(q3, 3), "lo": round(lo, 3), "hi": round(hi, 3),
            "media": round(float(s.mean()), 3), "n": int(len(s))}
G["caja_cadena"] = [{"chain": c, **caja(sku[sku.chain == c].precio_relativo)} for c in CH]
G["caja_marca"] = [{"chain": c, "marca": m, **caja(marca[(marca.chain == c) & (marca.es_marca_propia == (m == "mb"))].precio_relativo)}
                   for c in CH for m in ["fab", "mb"]]
gr = integ.drop_duplicates(subset=["chain", "familia", "unidad_comparacion"])
# Cebolla fresca: en Mercadona y Dia se vende por kg y por unidad; se cuenta solo por kg (30 familias por cadena)
gr = gr[~((gr.familia == "Cebolla fresca") & (gr.unidad_comparacion == "€/ud"))]
G["subidas"] = [{"chain": c, "subio": int(gr[gr.chain == c].subio.sum()), "total": int((gr.chain == c).sum())} for c in CH]

# cesta ponderada (06_hipotesis, celda 13): mediana de las medianas por SKU, por familia+unidad, x cantidad estándar
def cantidad(fam, unidad):
    fam = str(fam).lower()
    if any(k in fam for k in ["mantequilla", "cafe", "café", "especia", "jamon", "jamón", "queso", "atun", "atún"]):
        return 0.25 if unidad == "€/kg" else 1.0
    if any(k in fam for k in ["aceite", "embutido", "fiambre", "chocolate", "cacao", "galleta", "cereal"]):
        return 0.50 if unidad in ["€/kg", "€/L"] else 1.0
    if unidad == "€/lavado":
        return 15.0
    return 1.0

comunes = sku.groupby(["familia", "unidad_comparacion"]).chain.nunique()
comunes = comunes[comunes == 3].index
sk3 = sku.set_index(["familia", "unidad_comparacion"]).loc[comunes].reset_index()
piv = sk3.groupby(["familia", "unidad_comparacion", "chain"]).precio_mediano.median().unstack()[CH]
qty = pd.Series([cantidad(f, u) for f, u in piv.index], index=piv.index)
tot = piv.mul(qty, axis=0).sum()
print("cesta total:", tot.round(2).to_dict())

# por mes: mismo método, con la mediana de cada SKU dentro del mes
base = integ[~integ.outlier_cesta].copy(); base["mes"] = base.fecha.dt.month
skm = base.groupby(["mes", "chain", "sku", "familia", "unidad_comparacion"]).precio_comparacion.median().reset_index()
pm = skm.groupby(["mes", "familia", "unidad_comparacion", "chain"]).precio_comparacion.median()
cesta = []
for (f, u) in piv.index:
    item = {"familia": f, "unidad": u, "cantidad": float(qty[(f, u)]),
            "precio": {c: round(float(piv.loc[(f, u), c]), 4) for c in CH},
            "mes": {c: [None if (m, f, u, c) not in pm.index else round(float(pm[(m, f, u, c)]), 4) for m in (9, 10, 11)] for c in CH}}
    cesta.append(item)
G["cesta"] = cesta
G["cesta_total"] = {c: round(float(tot[c]), 2) for c in CH}
# evolución diaria (mismo método que la Figura 8 del Informe: desde el 18/09, mediana diaria por familia y cadena)
h = integ[(~integ.outlier_cesta) & (integ.fecha >= pd.Timestamp("2026-09-18"))]
h = h.set_index(["familia", "unidad_comparacion"]).loc[comunes].reset_index()
sf = h.groupby(["fecha", "familia", "unidad_comparacion", "chain"]).precio_comparacion.median().unstack()[CH]
dias = sorted(sf.index.get_level_values(0).unique())
G["dias"] = [d.strftime("%Y-%m-%d") for d in dias]
for item in cesta:
    f, u = item["familia"], item["unidad"]
    sub = sf.xs((f, u), level=(1, 2)).reindex(dias)
    item["dia"] = {c: [None if pd.isna(v) else round(float(v), 4) for v in sub[c]] for c in CH}
w = sf.mul(pd.Series([cantidad(f, u) for _, f, u in sf.index], index=sf.index), axis=0).groupby(level=0).sum()[CH]
print("índice fin:", (w.iloc[-1] / w.iloc[0] * 100).round(1).to_dict())
js("DATA_GRAFICOS", G, "graficos.js")
