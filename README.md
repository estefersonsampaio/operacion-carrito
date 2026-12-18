# 🛒 Operación Carrito
### ¿Dónde sale más barata la compra en Madrid?

Análisis exploratorio (EDA) de los precios **diarios** de **Mercadona**, **Dia** y **Ahorramas** en Madrid, del **01/09 al 30/11/2026**, con datos públicos de [OpenCesta](https://github.com/ruvelro/opencesta).

*Fundamentos de Análisis y Preprocesamiento de Datos · Trabajo grupal · Máster en Big Data y Business Intelligence · Diciembre 2026*

---

## ▶️ Empieza aquí

| | Qué es | Enlace |
|---|---|---|
| 🎤 | **Presentación interactiva** (se abre en el navegador) | **[Abrir la presentación](https://estefersonsampaio.github.io/operacion-carrito/04_Presentacion/)** |
| 📄 | **Informe técnico** v1.0 (26 páginas) | [03_Informe/Informe_Tecnico_OperacionCarrito_v1.0.pdf](03_Informe/Informe_Tecnico_OperacionCarrito_v1.0.pdf) |
| 📓 | **Notebooks** con código y resultados | [02_Notebooks/](02_Notebooks/) |
| 🗂️ | **Datos** (bruto, limpio, integrado) | [01_Datos/](01_Datos/) |

> En la presentación: **→** avanza · **D** datos · **N** notebooks · **S** simulador de cesta · **F** pantalla completa · **H** ayuda.

---

## 📌 Las cinco respuestas

| # | Pregunta | Respuesta |
|---|---|---|
| 1 | ¿Qué cadena es más barata? | **Mercadona**: un 9 % por debajo de la mediana de su familia (Kruskal-Wallis, p < 0,001). |
| 2 | ¿Compensa la marca blanca? | **Sí**: un **22,3 %** más barata en mediana (Mann-Whitney, p < 0,001), en las tres cadenas. |
| 3 | ¿El formato grande sale más barato? | **Sí**: el precio por unidad baja al crecer el envase (Spearman entre −0,53 y −0,75). |
| 4 | ¿Cuánto cuesta la misma cesta? | 30 familias: **55,94 €** en Mercadona, 75,68 € en Dia y 76,00 € en Ahorramas (+35 %). |
| 5 | ¿Qué ha subido desde septiembre? | Solo la cesta de **Ahorramas** se encarece (+12,2 %). Dia tiene más familias al alza (60 %), sin diferencia significativa (χ², p = 0,12). |

---

## 👥 Equipo

| Persona | Papel |
|---|---|
| **Esteferson Sampaio** | Coordinación, Informe y presentación |
| **Eduardo Escobar** | Limpieza |
| **Alexa Franco** | Limpieza |
| **Gabriela Veriato** | Integración y EDA univariante |
| **Gabriel Moya** | EDA bivariante e hipótesis |

---

## 🗺️ Qué hay en cada carpeta

```
operacion-carrito/
├── 00_Gestion/        Propuesta del proyecto y cronograma
├── 01_Datos/
│   ├── bruto/         Datos de OpenCesta sin tocar (+ LEEME_datos.md)
│   ├── limpio/        Una tabla limpia por cadena (+ auxiliar/: bitácoras y revisiones)
│   └── integrado/     Dataset único de las 3 cadenas (45.457 filas)
├── 02_Notebooks/      El análisis, paso a paso (ver tabla abajo)
├── 03_Informe/        Informe técnico v1.0 (PDF)
└── 04_Presentacion/   Presentación HTML interactiva + PowerPoint
```

| Notebook | Paso | Autoría |
|---|---|---|
| `00_carga_opencesta.py` | Descarga de los *releases* diarios de OpenCesta | Esteferson |
| `01_introduccion_dataset.ipynb` | 01 · Introducción y objetivos | Esteferson |
| `02_limpieza_mercadona.ipynb`, `02_limpieza_ahorramas.ipynb` | 02 · Limpieza | Eduardo |
| `02_limpieza_dia_fase1.ipynb`, `02_limpieza_dia_fase2_3.ipynb` | 02 · Limpieza | Alexa |
| `03_04_integracion_y_eda_univariante.ipynb` | 03 · Integración y 04 · EDA univariante | Gabriela |
| `05_eda_bivariante.ipynb` | 05 · EDA bivariante | Gabriel |
| `06_hipotesis.ipynb` | 06 · Contraste de hipótesis | Gabriel |

---

## ⚙️ Cómo reproducirlo

```bash
git clone https://github.com/estefersonsampaio/operacion-carrito.git
cd operacion-carrito
pip install -r requirements.txt
jupyter lab 02_Notebooks/
```

Los notebooks leen los datos con rutas relativas (`../01_Datos/...`), así que funcionan tal cual tras clonar.
El notebook `03_04` se ejecutó en Databricks (PySpark); sus resultados quedan guardados en el propio notebook.

---

## 📜 Fuente y licencias

- **Datos:** [OpenCesta](https://github.com/ruvelro/opencesta), licencia **ODbL 1.0**. Los datos de `01_Datos/` son una obra derivada y se publican con la misma licencia ([LICENSE-DATA.md](LICENSE-DATA.md)).
- **Código** (notebooks y scripts): licencia **MIT** ([LICENSE](LICENSE)).
- La presentación incluye [d3.js](https://d3js.org) (licencia ISC).
