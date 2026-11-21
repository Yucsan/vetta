# Supabase para Vetta — guía paso a paso

> Usa un proyecto **nuevo** solo para Vetta. Solo necesitamos la **Project URL** y la **anon key** (o *publishable key*). Nunca la service role key ni la contraseña de la base de datos.

## 1. Crear el proyecto
1. https://supabase.com/dashboard → **New project**.
2. Nombre `vetta`, región **West EU (Ireland)** o la más cercana. La contraseña de la BD la genera Supabase: guárdala tú, no la necesita nadie del equipo.
3. Espera a que termine de crearse (1-2 min).

## 2. Crear tablas y seguridad (schema.sql)
1. Menú izquierdo → **SQL Editor** → **New query**.
2. Abre `supabase/schema.sql` del repo, copia **todo** y pégalo.
3. Pulsa **Run**. Debe decir *Success. No rows returned*.
4. Comprueba en **Table Editor** que aparecen `principios_activos` y `escaneos`, ambas con la etiqueta **RLS enabled**.

Se puede volver a ejecutar sin romper nada (usa `if not exists` / `drop policy if exists`).

## 3. Importar el borrador (seed.csv)
1. **Table Editor** → tabla `principios_activos`.
2. Botón **Insert** → **Import data from CSV**.
3. Arrastra `supabase/seed.csv`. En la vista previa comprueba que las columnas son `nombre, perro, gato, notas, fuente, revisado` (la columna `id` no va en el CSV; se genera sola).
4. **Import data**. Deberían quedar **56 filas**, todas con `revisado = false`.

Si da error de duplicado es que ya se importó: no hace falta repetir.

## 4. Pasarme las variables (lo haces tú)
1. **Project Settings** → **API** (o **API Keys**).
2. Copia la **Project URL** y la **anon public** key (si ves *publishable key* `sb_publishable_...`, vale igual).
3. En la raíz del proyecto, crea `.env.local` (copia de `.env.example`) y rellénalo:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. Reinicia `npm.cmd run dev`. **No pegues las claves en el chat ni en el código.**
5. Para Vercel: añade las mismas dos variables en Vercel → Settings → Environment Variables (Production y Preview) antes de desplegar.

## 5. Revisión veterinaria (para el compañero que edite)
- **Table Editor** → `principios_activos` → doble clic en una celda para editarla.
- `perro` / `gato`: solo `seguro`, `peligroso` o `consultar` (la BD rechaza cualquier otro valor).
- `revisado`: ponlo a **true** solo cuando un veterinario haya validado esa fila. Cambia `fuente` (ej. "Revisado por Dra. X, 21-nov") y quita "BORRADOR" de `notas`.
- `nombre`: **minúsculas, sin tildes, sin sal** (`acido acetilsalicilico`, no `Ácido acetilsalicílico sódico`). Es lo que cruzamos con la AEMPS.
- Añadir fila: **Insert** → **Insert row**.

### Cómo decide la app el color
| Situación | Color |
|---|---|
| `revisado = true` y especie = `seguro` | 🟢 Verde |
| especie = `peligroso` (revisado o no) | 🔴 Rojo |
| cualquier otro caso (no está, no revisado, `consultar`) | 🟠 Ámbar |
| varios principios activos | el **peor** de todos |

Por eso, con el borrador sin revisar, **nunca saldrá verde**: es lo esperado.

## 6. Ver los escaneos
**Table Editor** → `escaneos`. Desde el panel se ven todos; la app (anon) solo puede insertar, no leer.

## 7. Productos para mascotas (piensos, snacks…)
Tabla `productos` (crear con `supabase/2026-11-21_productos.sql`). La app la consulta **antes** que Open Pet Food Facts.
- **Añadir un producto:** Table Editor → `productos` → **Insert** → **Insert row**.
  - `ean`: el número que aparece bajo el código de barras (13 dígitos, sin espacios).
  - `nombre`, `marca`: lo que pone la caja.
  - `ingredientes`: copiados del envase, separados por comas (ej. `pollo, arroz, glicerina, …`).
  - `perro` / `gato`: déjalos en `consultar` salvo que un veterinario diga otra cosa.
  - `fuente`: p. ej. `Envase, equipo Vetta 21-nov`. `revisado`: `false`.
- Si los ingredientes contienen algo que `principios_activos` marca como `peligroso` (p. ej. xilitol), la app muestra un aviso.
- Colores: mismas reglas que los medicamentos (verde solo con `revisado = true` y `seguro`).
