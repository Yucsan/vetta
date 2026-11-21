# APIs de la AEMPS — verificadas con curl el 20-nov-2026

Ambas son públicas, sin clave, GET, devuelven JSON. Respuestas reales guardadas en `docs/samples/`.

| | CIMA (uso humano) | CIMAVet (veterinario) |
|---|---|---|
| Base | `https://cima.aemps.es/cima/rest/` | `https://cimavet.aemps.es/cimavet/rest/` |
| Por CN | `medicamento?cn=715140` | `medicamento?cn=591246` |
| Por nº registro | `medicamento?nregistro=81807` | `medicamento?nregistro=4317%20ESP` |
| Búsqueda | `medicamentos?nombre=...` / `presentaciones?nombre=...&comerc=1` | `medicamentos?nombre=...` (subcadena) / `medicamentos?practiv1=meloxicam` |
| CORS | `Access-Control-Allow-Origin: *` | (igualmente usaremos proxy en `/api/medicamento`) |

## Comportamiento comprobado

- CN encontrado → **HTTP 200** con JSON del medicamento.
- CN no encontrado → **HTTP 204 sin cuerpo** (no 404). Probado en ambas con `000001`.
- Los CN no se solapan: CN humano `715140` en CIMAVet → 204; CN veterinario `591246` en CIMA → 204. Por eso el orden CIMAVet → CIMA es seguro.
- Ojo: `999999` SÍ existe en CIMA (Ambroxol Ratiopharm, no comercializado). No usarlo como "CN falso" en pruebas; usar `000001`.
- En CIMAVet `medicamentos?nombre=MELOXICAM` devuelve 0 (el nombre es del producto, no del principio); para principio activo usar `practiv1`.

## Campos reales — CIMA (`medicamento?cn=`)

Ejemplo `715140` (Couldina con ibuprofeno):
- `nregistro` (string) — `"81807"`
- `nombre` (string) — `"COULDINA CON IBUPROFENO COMPRIMIDOS EFERVESCENTES"`
- `pactivos` (string, separado por comas) — `"IBUPROFENO LISINA, CLORFENAMINA MALEATO, FENILEFRINA HIDROCLORURO"`
- `principiosActivos[]` — `{ id, codigo, nombre, cantidad, unidad, orden }`; `nombre` en MAYÚSCULAS **con sal** (`"IBUPROFENO LISINA"`)
- `vtm` — `{ id, nombre }`; nombre base en minúsculas, combinaciones con ` + `: `"ibuprofeno + clorfenamina + fenilefrina"`. Ejemplo `720447`: `"paracetamol"`. **Es la mejor clave para cruzar con nuestra tabla** (sin sales).
- `presentaciones[]` — `{ cn, nombre, estado, comerc, psum }`
- Otros: `labtitular`, `cpresc`, `comerc`, `receta`, `generico`, `atcs[]`, `excipientes[]`, `viasAdministracion[]`, `formaFarmaceutica`, `dosis`, `docs[]`, `fotos[]`
- **No hay especies** (es uso humano).

## Campos reales — CIMAVet (`medicamento?cn=`)

Ejemplo `591246` (Animeloxan 1,5 mg/ml suspensión oral para perros):
- `nregistro` — `"4317 ESP"` (o `"EU/2/..."` para centralizados)
- `nombre` — `"ANIMELOXAN 1,5 mg/ml SUSPENSION ORAL PARA PERROS"`
- `pactivos` (string, separado por **`;`**) — `"MELOXICAM"`; ej. `592791`: `"IMIDACLOPRID;FLUMETRINA"`
- `principiosActivos[]` — `{ id, codigo, nombre, cantidad, unidad, orden }` → `[{"nombre":"MELOXICAM",...}]`
- **`especies[]`** — `{ id, nombre }` → `[{"id":14,"nombre":"Perros"}]`. Vistos: `Perros` (14), `Gatos` (15), `Bovino` (1), `Ovino` (2), `Caprino` (3), `Porcino` (7)
- Otros útiles: `dispensacion`, `tipoMedicamento`, `indicaciones[]`, `contraindicaciones[]`, `reaccionesAdversas[]` (por especie), `tiemposEspera[]`, `presentaciones[]`, `atcs[]`, `excip`, `docs[]`
- **No hay `vtm`**. En el listado `medicamentos?...` no viene `especies`; solo en el detalle.

## CN de prueba (reales)

| CN | API | Medicamento | Principios |
|---|---|---|---|
| 720447 | CIMA | Paracetamol Accord 1 g comp. efervescentes | paracetamol |
| 715140 | CIMA | Couldina con ibuprofeno | ibuprofeno lisina, clorfenamina, fenilefrina |
| 591246 | CIMAVet | Animeloxan 1,5 mg/ml (perros) | meloxicam — especie: Perros |
| 592791 | CIMAVet | Actifend collar para gatos | imidacloprid, flumetrina — especie: Gatos |
| 581124 | CIMAVet | Syva-Bax (bovino, porcino, ovino, caprino) | toxoides — sin perro/gato |
| 000001 | ambas | — | 204 no encontrado |

## Extracción del CN del código de barras (PENDIENTE de verificar con cajas reales)

Hipótesis a comprobar en el Paso 5, no verificado aún:
- EAN-13: `847000` + CN (6 dígitos) + dígito de control.
- DataMatrix (GS1): contiene `(01)` GTIN-14 `0847000XXXXXXC` → CN = 6 dígitos tras `847000`.
- Code 39 / cupón precinto: contiene el CN (6 dígitos, a veces 7 con control).

---

# Open Pet Food Facts (piensos y snacks) — verificado con curl el 21-nov-2026

Base de datos colaborativa (no oficial), sin clave. URL por código de barras:
`https://world.openpetfoodfacts.org/api/v2/product/{EAN}.json?fields=code,product_name,brands,categories,ingredients_text,ingredients_text_es,countries,image_front_url,completeness`

- Encontrado → `{"status":1, "product":{...}}`. No encontrado → **HTTP 404** con `{"status":0,"status_verbose":"product not found"}`.
- Open Food Facts / Open Products Facts responden `"product found with a different product type: petfood"` para piensos: usar el host de petfood.

| EAN | Producto | Resultado |
|---|---|---|
| 5025659386300 | Advent calendar Cupid & Comet (snacks perro) | **Encontrado**, nombre + foto, pero `ingredients_text` **vacío**, completeness 0.26 |
| 8437023562413 | Pienso (producto del equipo, español) | **No encontrado** en ninguna de las 3 bases |

Cobertura (consulta `search`, 21-nov-2026): 15.966 productos en total; 1.306 con país España; solo **279** de España con ingredientes completos.

**Conclusión:** sirve para mostrar nombre/foto de algunos productos, pero no para un veredicto de seguridad por ingredientes. Para el pitch, los piensos son roadmap (base de datos propia con fabricantes/veterinarios).

**Licencia:** ODbL (base derivada = misma licencia). Guardar sus datos aparte de nuestras tablas revisadas. Fuentes oficiales para cotejar ingredientes/aditivos: ver `docs/fuentes-europeas.md`.

# Excipientes (CIMA) — verificado
`excipientes[]` = `{ id, nombre, cantidad, unidad, orden }`. Ej. CN 654599 (Nicorette Freshfruit 2 mg chicles): `{"nombre":"XILITOL (E-967)","cantidad":"314,0","unidad":"mg"}`. Puede venir repetido; `cantidad` a veces "IP". CIMAVet también trae `excipientes[]` (ej. Animeloxan, perros, lleva xilitol).
