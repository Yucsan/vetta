# PLAN — Vetta

## ESTADO ACTUAL (21-nov-2026, 19:35) — leer primero en una sesión nueva
- Producción: https://vetta-amber.vercel.app (despliega solo el usuario con `vercel.cmd --prod`). Desplegado a las 19:30 con `a181ac5` (incluye `e4917c9` y el menú ⋮): comprobado en el JS de producción. Versión estable etiquetada: `v0.5-demo`.
- Repo: GitHub privado `Yucsan/vetta`. Colaborador: Jesús (`tolosnombres`, farmacéutico jefe, valida los datos). Su rama `docs/fuentes-europeas` ya está unida a main.
- **Fuentes de datos**:
  - Medicamentos: AEMPS en directo (CIMAVet → CIMA) para identificar; reglas de color y mensajes de `data/` (datos de Jesús: botiquin, principios_activos, productos, alimentos) con la tabla Supabase `principios_activos` solo de respaldo.
  - Otros códigos de barras: tabla Supabase `productos` → Open Pet Food Facts (producto_mascota) → Open Food Facts (alimento_humano, cruzado con `data/alimentos.json`) → no_registrado.
  - Buscador por texto: solo `data/*.json` (incluye `data/complementos.json`).
  - Escaneos: Supabase `escaneos` (solo inserción desde la app), con tipos medicamento_humano / medicamento_veterinario / producto_mascota / alimento_humano / no_registrado.
- **Perfiles** (login ficticio, `lib/perfil.ts`): dueño sin clave; farmacéutico y veterinario con clave 1234 → ven además la ficha técnica de CIMA/CIMAVet (`components/ficha-tecnica.tsx`). El dueño no ve enlaces a fichas oficiales (AEMPS/EMA).
- **Textos**: medicamentos en ámbar "Consulta a tu veterinario"; piensos "Revisa la etiqueta" / "Nada peligroso detectado" / "Producto no registrado" / "Ingredientes de riesgo"; no cambiar textos de `data/` sin Jesús; nunca dosis.
- **Decisiones**: no guardar ingredientes aportados por usuarios; OCR gratis en el móvil (Tesseract.js), no IA de pago; registro de aditivos UE / Nomenclátor = roadmap.
- **Hecho y desplegado**: menú ⋮ en la cabecera (`components/menu-vetta.tsx`) con "Ayuda y acerca de Vetta" (`components/ayuda.tsx`: buscador sin tildes, 9 problemas frecuentes, "Sobre Vetta" ajustado a la app con 4 colores, CIMA + CIMAVet en directo, UPD solo para verificar, revisión del farmacéutico, Open Food Facts; contacto ficticio vetta.contacto@vetta.com) y "Cambiar perfil". Probado en localhost a 375 px.
- **Vetta Plus (22-nov, demo)**: perfil "Dueño Plus" (id interno `premium`, usuario `maria.demo`, clave 1234) con mascota precargada Luna (`lib/premium.ts`), barra inferior Comprobar · Guía · Emergencia (rojo) · Ayuda, guía de cuidados (`components/guia.tsx`, textos de Jesús en `data/guia.json`) y emergencia simulada → el veterinario ve el 1 rojo en la entrada y la campana, y acepta (`components/panel-veterinario.tsx`). Alertas en localStorage (`vetta_alertas`): solo funciona en el mismo móvil. Dueño gratis ve la tarjeta "Vetta Plus" maquetada. "Reiniciar app" al final de Ayuda borra emergencias y progreso y vuelve a la entrada.
- **Pendiente (en este orden)**:
  1. Probar el menú ⋮, la ayuda y Vetta Plus en el móvil.
  2. ~~Guía de cuidados~~ hecha dentro de Vetta Plus.
  3. Flujo "producto no encontrado": preguntar el principio activo (lista de `data/principios_activos.json`).
  4. Antes del pitch: borrar filas "PRUEBA … (borrar)" de `escaneos`.

## Paso 0 · Verificar APIs (antes de programar)
- [x] Probar CIMA (`/cima/rest/medicamento?cn=...`) con un CN real
- [x] Localizar y probar la API REST de CIMAVet con un CN real veterinario
- [x] Documentar URLs y campos reales en `docs/apis.md` (CN probados: 720447, 715140, 712513, 591246, 592791, 581124; inexistente 000001)

## Paso 1 · Proyecto base
- [x] `create-next-app` (TS, Tailwind, ESLint, App Router, npm) en esta carpeta
- [x] `npx.cmd shadcn@latest init` + componentes Card, Button, Badge, Input
- [x] `.env.example` vacío, `.env.local` en `.gitignore`
- [x] `git init` + commits
- [x] Repo privado `Yucsan/vetta` creado con `gh` y push hecho
- [x] Corregir fuente serif (variable `--font-sans` circular en globals.css)

## Paso 2 · API proxy
- [x] `/api/medicamento?cn=XXXXXX`: CIMAVet primero, CIMA de respaldo
- [x] Normalizar respuesta: nombre, principios activos, especies de destino, origen
- [x] Probar con CN reales (humano y veterinario) y con CN inexistente
- [ ] Probar error de red real (502) — no simulado aún

## Paso 3 · Supabase
- [x] `supabase/schema.sql` (tablas + RLS)
- [x] `supabase/seed.csv` con 54 principios activos BORRADOR (revisado = false)
- [x] Guía paso a paso en `docs/supabase.md`
- [x] Cliente Supabase (`lib/supabase.ts`), acepta `..._ANON_KEY` o `..._PUBLISHABLE_KEY`
- [x] Usuario: proyecto "vetta" creado, schema.sql ejecutado, CSV importado, `.env.local` creado
- [x] RLS verificada con la clave real: SELECT principios OK (54 filas); UPDATE/DELETE/INSERT principios bloqueados; INSERT escaneos OK; SELECT escaneos bloqueado

## Paso 4 · Lógica del semáforo
- [x] Función pura `evaluar()` en `lib/semaforo.ts` (11 casos de reglas probados, 0 fallos)
- [x] Cruce con `principios_activos` (minúsculas, sin tildes, tolera sal: "ibuprofeno lisina" → ibuprofeno)
- [x] Guardar cada escaneo en `escaneos` (también los no encontrados)

## Paso 5 · UI y flujo completo
- [x] Campo CN manual + botón Consultar activos
- [x] Pantalla resultado: nombre, principios activos, semáforo perro/gato, especies de destino, aviso fijo
- [x] Estados: cargando, no encontrado, CN no válido, error de red (con Reintentar)
- [x] Escáner con @zxing/browser (DataMatrix, EAN-13, Code 39, Code 128) y extracción del CN (15 casos probados)
- [x] Plan B "Hacer foto del código": probado con cajas reales en el móvil del usuario ✅
- [ ] Probar el escáner con cajas reales en el móvil (URL de Vercel) — en vivo no lee en el móvil del usuario
- [x] Estado: permiso de cámara denegado (probado en navegador sin cámara)
- [x] lint + build OK

## Paso 6 · Despliegue
- [x] Variables añadidas en Vercel (Production)
- [x] Primer `vercel.cmd --prod` y consulta manual probada en móvil por el usuario
- [x] Escáner desplegado; foto OK en móvil, escaneo en vivo pendiente de diagnóstico

## Paso 7 · Pulido para el pitch
- [ ] Diseño mobile, iconos, textos
- [ ] Datos de demo: CN probados para el pitch
- [ ] Cambios que pida el equipo
- [ ] (ver Paso 8) borrar filas de prueba

## Paso 8 · Ampliación (21-nov)
- [x] Open Pet Food Facts verificado con 2 productos del equipo: 1 encontrado sin ingredientes, 1 no encontrado → piensos al roadmap (docs/apis.md)
- [x] Estado AZUL: medicamento veterinario autorizado para la especie (probado: 591246 azul perro, 592791 azul gato)
- [x] Avisos de excipientes peligrosos (xilitol) — 10 casos de reglas probados
- [x] Usuario: SQL xilitol + nicotina ejecutado
- [x] Nicorette 654599 verificado: perro rojo + aviso xilitol, gato rojo
- [x] Escáner acepta códigos de producto (EAN) → /api/producto (Open Pet Food Facts), siempre ámbar "Revisa la etiqueta"; probado con los 2 productos del equipo
- [x] Código: guardar escaneos de productos (columnas tipo + ean)
- [x] Usuario: migración escaneos_productos ejecutada
- [x] Verificado con la clave real: 8 pruebas (inserciones, reglas, permisos) + API de punta a punta
- [x] Desplegado (escaneos de productos)
- [x] Filas de prueba borradas por el usuario
- [x] Código: tabla propia `productos` (antes que Open Pet Food Facts), semáforo por especie para productos (7 casos probados)
- [ ] Usuario: ejecutar `supabase/2026-11-21_productos.sql` y rellenar ingredientes de los 2 productos
- [ ] Verificar con la clave real y desplegar
- [x] Desplegado y probado en móvil por el usuario (piensos incluidos)
- [x] Usuario: tabla `productos` creada (lectura OK, escritura bloqueada desde la app)
- [x] OCR gratis en el móvil (Tesseract.js 7, español): "Fotografiar ingredientes" → corregir texto → /api/ingredientes → avisos (detección tolerante a errores de OCR, 10 casos probados). No se guarda.
- [x] Probado en navegador con etiqueta simulada: OCR en 4 s y aviso de xilitol para perro
- [x] OCR desplegado y probado con envase real en el móvil del usuario
- [x] Resultado visible tras "Analizar ingredientes" (con y sin avisos) + desplazamiento al veredicto
- [x] Decisión del equipo (21-nov): NO guardar ingredientes aportados por usuarios (cualquiera podría meter cualquier cosa). Los ingredientes "buenos" solo se añaden desde el panel de Supabase.

## Paso 9 · Datos del equipo + diseño Vetta (21-nov)
Decisiones: escáner sigue con AEMPS; Jesús (farmacéutico jefe) valida los datos (verde solo con revisado = true, si no "Pendiente de revisión"); datos como JSON en `data/`; login ficticio con clave; perfiles propietario / farmacéutico / veterinario (los dos últimos = misma vista).
- [x] Bloque 1: datos del equipo en `data/` (comida 33, botiquín 27, principios vet 15, productos vet 56, mostrador 12, complementos 15 con 7 enlaces del Excel; sin columna de dosis) + docs originales en `docs/equipo/`
- [x] Bloque 1: buscador por texto (nombre + sinónimos, sin tildes) → ficha con nivel por especie, urgencia, presentaciones, fuentes, "Pendiente de revisión"
- [x] Bloque 1: estilo Vetta (logo, Inter, verde #12A06B, rojo #D70015, ámbar #B25000) en toda la app
- [ ] Bloque 2: barra inferior + guía de cuidados (+ Alarma, Ayuda)
- [x] Bloque 3: entrada con 3 perfiles (dueño sin clave; farmacéutico y veterinario con clave de demo 1234), recordado en el móvil, "Cambiar perfil"
- [x] Bloque 4: ficha técnica para profesionales (dispensación, composición, excipientes, indicaciones, contraindicaciones, reacciones adversas, tiempos de espera, PDF ficha y prospecto). Sin posología.
- [x] Bloque 5 (adelantado): escáner usa las reglas de Jesús (Supabase de respaldo), mensajes del equipo, "No usar en gatos", presentaciones, urgencia; producto vet de otra especie → rojo; títulos unificados. Comparado antes/después con 11 CN reales.
- [x] Quitadas las sugerencias del buscador
- [ ] Bloque 6: producto no encontrado
- [x] Productos: clasificación mascota / alimento para personas (Open Food Facts) / sin identificar; comida de personas cruzada con la comida de Jesús (Cola Cao → chocolate, rojo; leche → precaución)
- [x] Textos ámbar de productos de mascotas: "Revisa la etiqueta" (sin ingredientes), "Nada peligroso detectado" (sin riesgos), "Producto no registrado" (3A), "Ingredientes de riesgo"
- [x] Ingredientes de riesgo de la comida de Jesús (cacao, uva/pasas, cebolla, ajo, xilitol, café, alcohol, macadamia) también en piensos y foto de ingredientes
- [x] Desplegado y probado en móvil por el usuario (perfiles, ficha técnica, clasificación de productos)
- [x] Código: tipos de escaneo detallados (medicamento_humano / medicamento_veterinario / producto_mascota / alimento_humano / no_registrado), con respaldo al tipo antiguo si falta el SQL
- [x] SQL de tipos de escaneo y GastroCare ejecutados y verificados con la clave real (GastroCare: "Nada peligroso detectado")
- [x] Desplegar tipos de escaneo
- [ ] Borrar filas de prueba "PRUEBA … (borrar)" en `escaneos`
- [x] Medicamentos en ámbar: "Consulta a tu veterinario". El dueño no ve la ficha de la AEMPS; en el buscador ve "CIMA Vet"/EMA sin enlace (profesionales con enlace)
