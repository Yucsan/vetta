# Vetta — contexto para Claude

App web mobile-first, en español, que escanea el código de barras de un medicamento y dice si es seguro para perro y gato.
Prototipo para Startup Weekend Sevilla (Techstars, SevillaUp, 20-22 nov 2026). Demo el domingo ante jurado: el flujo principal tiene que funcionar de punta a punta y verse bien en móvil.

Stack: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase, desplegado en Vercel. Sin login real (usuario demo ficticio si hace falta).

## ENTORNO (Windows 11, PowerShell)
- La ejecución de scripts de PowerShell está bloqueada: usar SIEMPRE `npm.cmd`, `npx.cmd`, `pnpm.cmd`, `vercel.cmd`. Nunca `npm`/`npx`/`vercel` a secas.
- Instalado y con sesión iniciada: Node 22, Git (user.name Yucsan), gh, VS Code, Vercel CLI.
- `Documentos\hackathon-test` es una plantilla de referencia (Next.js + Tailwind + shadcn ya desplegada). Se puede mirar, NUNCA modificar.
- Vercel plan Hobby: solo el dueño despliega con `vercel.cmd --prod`. Los compañeros colaboran por GitHub y prueban en localhost.
- Supabase plan free: proyecto nuevo dedicado a Vetta. Hay otro proyecto del usuario que NO se toca ni se menciona. Solo se usan Project URL y anon key.
- La cámara solo funciona en HTTPS o localhost: para probar en móvil, usar la URL de Vercel.
- Las variables de `.env.local` NO se suben a Vercel: hay que añadirlas en Vercel (Settings → Environment Variables o `vercel.cmd env add`). Recordarlo antes de cada despliegue.
- Antes de pedir un despliegue tras un cambio grande: `npm.cmd run lint` y `npm.cmd run build` deben pasar.

## SEGURIDAD DE CREDENCIALES
- Nunca pedir ni escribir contraseñas, service role key, contraseña de la BD ni tokens.
- Variables solo en `.env.local` (en `.gitignore`) y en Vercel. `.env.example` con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` vacíos. Ninguna clave en el código.
- Cuando hagan falta las variables, pedir al usuario que las ponga él en `.env.local`.

## REGLAS DE SEGURIDAD (obligatorias, no negociables)
- **Fuente de reglas**: datos del equipo en `data/` (revisados por Jesús, farmacéutico jefe); la tabla `principios_activos` de Supabase solo como respaldo.
- **Verde** SOLO si el dato tiene `revisado = true` (lo marca Jesús) y es seguro para esa especie.
- **Rojo** si está marcado `peligroso` (aunque no esté revisado: es una advertencia).
- **Ámbar** en cualquier otro caso: no encontrado, sin revisar o `consultar`. Nunca verde por defecto. Texto genérico en medicamentos: "Consulta a tu veterinario"; los piensos y la comida tienen sus propios textos.
- Varios principios activos → resultado = el PEOR (un rojo = rojo; un ámbar y resto verde = ámbar).
- Aviso siempre visible: "Resultado orientativo, no sustituye al veterinario."
- Medicamento veterinario de CIMAVet que no es para esa especie → rojo ("Este producto es para perros, no para gatos"; si `no_usar_en_gatos`, "puede ser mortal").
- **Azul** ("Medicamento veterinario · autorizado para X · con pauta de tu veterinario"): solo medicamento de CIMAVet con esa especie entre las de destino y ningún principio en rojo. Nunca es verde. (Aprobado por el equipo el 21-nov.) Única excepción: medicamentos que Jesús revisa expresamente para esa especie (`VET_REVISADO_VERDE` en `lib/semaforo.ts`, hoy Effitix 268/2400 y Seresto perros > 8 kg, solo en perro) → verde.
- Excipientes marcados `peligroso` para la especie (p. ej. xilitol en perro): aviso visible; un verde baja a ámbar; nunca rojo por sí solos; sin aviso si es azul.
- Productos para mascotas (tabla `productos` y Open Pet Food Facts): mismas reglas (verde solo revisado + seguro; rojo si peligroso; ámbar resto). Los avisos de ingredientes nunca ponen rojo por sí solos.
- No inventar datos veterinarios. Ante la duda, "consultar".

## PRINCIPIOS DE TRABAJO
- Primero el flujo principal de punta a punta con datos reales de la API; luego pulir.
- Proyecto simple: nada de librerías innecesarias.
- Commits pequeños y frecuentes. Repo GitHub privado "vetta" (avisar de los comandos `gh` antes de ejecutarlos).
- Cambios sobre la marcha: aplicarlos rápido y decir qué se toca.
- Al terminar cada fase: lint + build, explicar cómo correr en local (`npm.cmd run dev`, http://localhost:3000) y cómo desplegar con variables, y listar qué se ha verificado de verdad y qué no.
- No afirmar que algo funciona sin haberlo probado. No inventar respuestas de API ni nombres de campos.
- Plan de trabajo y estado: ver `PLAN.md`. APIs documentadas en `docs/apis.md`.

## Next.js
Esta versión de Next.js (16) tiene cambios incompatibles: ver `AGENTS.md` y leer `node_modules/next/dist/docs/` antes de usar APIs que no conozcas.
