"""Consolida los releases diarios de OpenCesta (sep–nov 2026) en un parquet bruto por cadena.

Uso: python -I consolidar_opencesta.py <carpeta_descargas> <carpeta_salida>
- <carpeta_descargas>/prices-AAAA-MM-DD/prices.tar.gz  (uno por día, de github.com/ruvelro/opencesta)
- No limpia nada: solo une los días y añade la columna `fecha` (fecha del snapshot).
- Mercadona: solo la zona de Madrid (mad1).
"""
import io
import re
import sys
import tarfile
from pathlib import Path

import pandas as pd

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
pat = re.compile(r"chain=([^/]+)/zone=([^/]+)/date=([0-9-]+)/prices\.parquet$")
KEEP = {"mercadona": {"mad1"}, "dia": None, "ahorramas": None}

partes = {c: [] for c in KEEP}
for tgz in sorted(src.glob("prices-*/prices.tar.gz")):
    with tarfile.open(tgz, "r:gz") as tf:
        for m in tf.getmembers():
            g = pat.search(m.name)
            if not g or not m.isfile():
                continue
            chain, zone, date = g.groups()
            if chain not in KEEP or (KEEP[chain] and zone not in KEEP[chain]):
                continue
            df = pd.read_parquet(io.BytesIO(tf.extractfile(m).read()))
            df.insert(0, "fecha", pd.to_datetime(date).date())
            partes[chain].append(df)

for chain, dfs in partes.items():
    full = pd.concat(dfs, ignore_index=True)
    full["fecha"] = pd.to_datetime(full["fecha"])
    path = out / f"bruto_{chain}.parquet"
    full.to_parquet(path, index=False)
    dias = full["fecha"].dt.date
    print(f"{chain:10s} filas={len(full):>8,} columnas={full.shape[1]} días={dias.nunique():>3} "
          f"desde={dias.min()} hasta={dias.max()} -> {path.name} ({path.stat().st_size/1e6:.1f} MB)")
