# Operación Carrito · 01_Datos

## Estructura

| Subcarpeta | Contenido | Quién la llena |
|---|---|---|
| `bruto/` | Datos de OpenCesta sin tocar (este archivo) | Esteferson |
| `limpio/` | Una tabla limpia por cadena | Eduardo y Alexa |
| `integrado/` | El dataset único de las 3 cadenas | Gabriela |
| `muestra_2026-11-25/` | Un solo día, para pruebas rápidas | — |

## Datos brutos (sep–nov 2026)

| Archivo | Cadena | Filas | Días | Periodo |
|---|---|---:|---:|---|
| `bruto_mercadona.parquet` | Mercadona (Madrid, zona `mad1`) | 388.049 | 90 | 01/09 – 30/11 |
| `bruto_dia.parquet` | Dia | 512.141 | 90 | 01/09 – 30/11 |
| `bruto_ahorramas.parquet` | Ahorramas | 329.856 | 73 | 18/09 – 30/11 |

- **Una fila = un producto en un día.** Las 21 columnas originales de OpenCesta + `fecha` (día del snapshot).
- **Sin limpiar:** solo se unieron los archivos diarios. La limpieza es el Paso 02.
- **Día que falta en las tres cadenas:** 20/09 (OpenCesta no publicó ese día).
- **Ahorramas empieza el 18/09:** es el primer día en que OpenCesta lo recoge.
- Generado con `02_Notebooks/00_carga_opencesta.py` a partir de los *releases* diarios `prices-AAAA-MM-DD`.
- **Versión final (carga del 01/12):** sep–nov completos. **Corte definitivo: 30/11**; diciembre queda fuera por decisión del equipo.
- Los días 01/09–27/11 son idénticos a la primera carga (27/11): solo se añadieron 28, 29 y 30/11.

## Cómo leerlos

```python
import pandas as pd
df = pd.read_parquet("../01_Datos/bruto/bruto_dia.parquet")   # necesita pyarrow
```

## Fuente y licencia

Datos de **OpenCesta** (github.com/ruvelro/opencesta), publicados bajo licencia **ODbL**:
hay que citar la fuente en el Informe y en la presentación.
