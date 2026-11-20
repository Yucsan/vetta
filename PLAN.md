# PLAN — Vetta

## Paso 0 · Verificar APIs (antes de programar)
- [x] Probar CIMA (`/cima/rest/medicamento?cn=...`) con un CN real
- [x] Localizar y probar la API REST de CIMAVet con un CN real veterinario
- [x] Documentar URLs y campos reales en `docs/apis.md` (nombre, principios activos, especies de destino)

## Paso 1 · Proyecto base
- [x] `create-next-app` (TS, Tailwind, ESLint, App Router, npm) en esta carpeta
- [x] `npx.cmd shadcn@latest init` + componentes Card, Button, Badge, Input
- [x] `.env.example` vacío, `.env.local` en `.gitignore`
- [x] `git init` + primer commit
- [x] Repo privado `Yucsan/vetta` creado con `gh` y push hecho

## Paso 2 · API proxy
- [x] `/api/medicamento?cn=XXXXXX`: CIMAVet primero, CIMA de respaldo
- [x] Normalizar respuesta: nombre, principios activos, especies de destino, origen
- [x] Probar con CN reales (humano y veterinario) y con CN inexistente
- [ ] Probar error de red real (502) — no simulado aún

## Paso 3 · Supabase
- [x] `supabase/schema.sql` (tablas + RLS: lectura pública de principios_activos, insert de escaneos con anon)
- [x] `supabase/seed.csv` con 54 principios activos BORRADOR (revisado = false)
- [x] Instrucciones paso a paso (docs/supabase.md): SQL Editor + importar CSV + marcar revisado
- [x] Cliente Supabase (lib/supabase.ts)
- [ ] Usuario: ejecutar schema.sql, importar CSV y poner variables en `.env.local`

## Paso 4 · Lógica del semáforo
- [ ] Función pura `evaluar()` con las reglas (verde solo revisado+seguro, rojo peligroso, ámbar resto, peor de todos)
- [ ] Cruce con `principios_activos` (normalización de nombres en minúsculas)
- [ ] Guardar cada escaneo en `escaneos`

## Paso 5 · UI y flujo completo
- [ ] Pantalla principal: botón Escanear + campo CN manual
- [ ] Escáner con @zxing/browser (Code 39, DataMatrix, EAN) y extracción del CN
- [ ] Pantalla resultado: nombre, principios activos, semáforo perro/gato, especies de destino, aviso
- [ ] Estados: cargando, no encontrado, error de red, permiso de cámara denegado
- [ ] lint + build OK

## Paso 6 · Despliegue
- [ ] Recordar variables de entorno en Vercel
- [ ] `vercel.cmd --prod` (lo ejecuta el usuario) y prueba en móvil con cámara

## Paso 7 · Pulido para el pitch
- [ ] Diseño mobile, iconos, textos
- [ ] Datos de demo: CN probados para el pitch
- [ ] Cambios que pida el equipo
