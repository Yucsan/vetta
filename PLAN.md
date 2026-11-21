# PLAN — Vetta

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
- [ ] Escáner con @zxing/browser (Code 39, DataMatrix, EAN) y extracción del CN
- [ ] Estado: permiso de cámara denegado
- [x] lint + build OK

## Paso 6 · Despliegue
- [ ] Usuario añade NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en Vercel
- [ ] `vercel.cmd --prod` (lo ejecuta el usuario) y prueba en móvil con cámara

## Paso 7 · Pulido para el pitch
- [ ] Diseño mobile, iconos, textos
- [ ] Datos de demo: CN probados para el pitch
- [ ] Cambios que pida el equipo
- [ ] Borrar la fila de prueba de `escaneos` (cn 000000, "PRUEBA RLS (borrar)")
