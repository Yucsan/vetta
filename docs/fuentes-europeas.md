# Fuentes fiables europeas para Vetta — investigadas el 21-nov-2026

Objetivo: que cada veredicto de Vetta se pueda trazar a una norma o a una fuente oficial/científica europea (nuestra ventaja frente a una IA general). Open Pet Food Facts solo sirve para *leer* el producto (nombre, foto, lista de ingredientes); **nunca** decide el semáforo.

> Importante: la base de **aditivos alimentarios** de la UE (Reg. 1333/2008, números E) es para **comida humana**. Para piensos y alimentos para mascotas la referencia legal es el **Registro UE de Aditivos para Piensos** (Reg. 1831/2003). Que un aditivo esté autorizado en comida humana no implica que lo esté en pienso para perro o gato, ni al revés.

Los `id` de la columna «id» ya están en `data/fuentes.json` y se pueden usar en el campo `fuentes` de los datos del equipo.

## Nivel 1 · Legal / oficial (la «verdad»)

| id | Fuente | Para qué en Vetta | Acceso |
|---|---|---|---|
| `ue_aditivos_piensos` | Registro UE de Aditivos para Piensos (Comisión Europea) | ¿Aditivo autorizado en pienso? ¿Para qué especie y con qué condiciones? | Web + descarga Excel (Food and Feed Information Portal) |
| `ue_catalogo_materias` | Reg. (UE) 68/2013 — Catálogo de materias primas | Nombres y definiciones oficiales de ingredientes de piensos | EUR-Lex (consolidado 24/07/2022) |
| `ue_767_2009` | Reg. (CE) 767/2009 — comercialización y etiquetado | Qué puede decir una etiqueta (prohíbe alegaciones de salud; art. 19 = requisitos para mascotas) | EUR-Lex |
| — | Reg. (UE) 2020/354 — piensos dietéticos | Usos dietéticos permitidos (renal, urinario…) para validar «piensos veterinarios» | EUR-Lex — *pendiente de verificar* |
| `ema_upd` | EMA — Union Product Database | Todos los medicamentos veterinarios autorizados en UE/EEE (ya usado en `data/productos.json`) | Web pública gratuita; la API está restringida a autoridades y titulares |
| `aemps_cimavet` | AEMPS — CIMA Vet + Nomenclátor Veterinario | España: ficha técnica, prospecto, principios activos, especies de destino (ya integrado, ver `docs/apis.md`) | API REST pública + Nomenclátor descargable |
| `rd_666_2023` | Real Decreto 666/2023 (BOE) | Base legal del «¿le doy un medicamento humano?»: prescripción en cascada; si hay veterinario equivalente, se receta ese | BOE consolidado |

## Nivel 2 · Científico / técnico

| id | Fuente | Para qué | Nota |
|---|---|---|---|
| `fediaf` | FEDIAF — Guías nutricionales perro/gato 2025 | Niveles de nutrientes; referencia reconocida por reguladores y veterinarios en Europa | Con copyright: **citar, no copiar** tablas a nuestra BD |
| `efsa_feedap` | EFSA — opiniones FEEDAP | Evaluación de seguridad de cada aditivo (base de cada autorización del registro) | |
| — | EFSA OpenFoodTox | Datos toxicológicos de sustancias para el motor de alertas | *pendiente de verificar* |
| — | RASFF Window | Alertas y retiradas de piensos en la UE | *pendiente de verificar* |
| `vpis` | VPIS / Animal PoisonLine (Reino Unido) | Referencia europea de toxicología veterinaria (de pago, por teléfono) | Referencia de derivación, no fuente de datos |

Las fuentes de EE. UU. que ya usamos (`aspca`, `fda`) siguen siendo válidas como apoyo para alimentos tóxicos; conviene acompañarlas de una europea cuando exista.

## Nivel 3 · Complementario

| Fuente | Pros | Riesgo |
|---|---|---|
| Open Pet Food Facts | API casi igual a Open Food Facts, volcado CSV gratis, escaneo tipo Yuka | Datos de voluntarios sin garantía; cobertura en España muy baja (ver `docs/apis.md`); sin Nutri-Score/NOVA |

**Licencia OPFF = Open Database License (ODbL):** una base de datos *derivada* debe publicarse con la misma licencia. Para proteger la base curada de Vetta: guardar los datos de OPFF en una capa aparte (consulta en vivo o tabla separada) y **no** mezclarlos con nuestras tablas revisadas.

## Arquitectura propuesta (roadmap, no para la demo)

1. **Lectura**: código de barras → OPFF (o foto/OCR) → lista de ingredientes y aditivos.
2. **Cotejo**: ingredientes/aditivos contra Registro de Aditivos para Piensos + Catálogo 68/2013; principios activos contra CIMA Vet / UPD.
3. **Veredicto**: reglas de `CLAUDE.md` (verde solo `revisado`; rojo si `peligroso`; ámbar el resto), mostrando siempre la fuente oficial.
4. **Tóxicos humanos en mascotas** (paracetamol en gato, ibuprofeno en perro…): no hay base oficial abierta → tabla propia curada por Jesús con bibliografía (ya es `data/` + `principios_activos`).
