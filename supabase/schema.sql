-- Vetta · esquema Supabase
-- Pegar entero en Supabase → SQL Editor → Run. Se puede ejecutar más de una vez.

-- ─────────────────────────────────────────────────────────────
-- 1. principios_activos: tabla de referencia (la edita el equipo desde el panel)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.principios_activos (
  id         bigint generated always as identity primary key,
  nombre     text not null unique
             check (nombre = lower(nombre) and length(trim(nombre)) > 0),
  perro      text not null default 'consultar'
             check (perro in ('seguro', 'peligroso', 'consultar')),
  gato       text not null default 'consultar'
             check (gato in ('seguro', 'peligroso', 'consultar')),
  notas      text,
  fuente     text,
  revisado   boolean not null default false,
  creado_en  timestamptz not null default now()
);

comment on column public.principios_activos.nombre is
  'Minúsculas y SIN tildes, nombre base sin sal (ej. "acido acetilsalicilico", "ibuprofeno").';
comment on column public.principios_activos.revisado is
  'Solo un veterinario pone true. La app solo da VERDE si revisado = true y la especie = seguro.';

-- ─────────────────────────────────────────────────────────────
-- 2. escaneos: registro de cada consulta (sin datos personales)
-- ─────────────────────────────────────────────────────────────
-- tipo 'medicamento' → cn (6 dígitos); tipo 'producto' → ean (pienso, snack…).
create table if not exists public.escaneos (
  id         uuid primary key default gen_random_uuid(),
  tipo       text not null default 'medicamento'
             constraint escaneos_tipo_check check (tipo in ('medicamento', 'producto')),
  cn         text check (cn ~ '^[0-9]{6}$'),
  ean        text constraint escaneos_ean_check check (ean is null or ean ~ '^[0-9]{8,14}$'),
  nombre     text check (nombre is null or length(nombre) <= 300),
  creado_en  timestamptz not null default now(),
  constraint escaneos_codigo_check check (
    (tipo = 'medicamento' and cn is not null) or (tipo = 'producto' and ean is not null)
  )
);

-- ─────────────────────────────────────────────────────────────
-- 3. Seguridad (RLS)
--    - principios_activos: lectura pública; sin insert/update/delete público.
--      (Se edita desde el panel de Supabase, que no pasa por RLS.)
--    - escaneos: la app (anon) solo puede INSERTAR; no puede leer, editar ni borrar.
-- ─────────────────────────────────────────────────────────────
alter table public.principios_activos enable row level security;
alter table public.escaneos           enable row level security;

drop policy if exists "lectura publica principios" on public.principios_activos;
create policy "lectura publica principios"
  on public.principios_activos for select
  to anon, authenticated
  using (true);

drop policy if exists "insertar escaneos" on public.escaneos;
create policy "insertar escaneos"
  on public.escaneos for insert
  to anon, authenticated
  with check (true);

-- Permisos explícitos (por si el proyecto no los concede por defecto).
revoke all on public.principios_activos from anon, authenticated;
revoke all on public.escaneos           from anon, authenticated;
grant select on public.principios_activos to anon, authenticated;
grant insert on public.escaneos           to anon, authenticated;
