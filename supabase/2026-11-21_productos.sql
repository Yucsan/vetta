-- Tabla propia de productos para mascotas (piensos, snacks…) con ingredientes
-- copiados del envase por el equipo. Solo AÑADE una tabla nueva: no toca nada existente.
-- SQL Editor → pegar todo → Run. Se puede ejecutar más de una vez.

create table if not exists public.productos (
  id           bigint generated always as identity primary key,
  ean          text not null unique
               constraint productos_ean_check check (ean ~ '^[0-9]{8,14}$'),
  nombre       text,
  marca        text,
  ingredientes text,
  perro        text not null default 'consultar'
               check (perro in ('seguro', 'peligroso', 'consultar')),
  gato         text not null default 'consultar'
               check (gato in ('seguro', 'peligroso', 'consultar')),
  notas        text,
  fuente       text,
  revisado     boolean not null default false,
  creado_en    timestamptz not null default now()
);

comment on column public.productos.ean is
  'Código de barras tal como aparece bajo las barras (normalmente 13 dígitos).';
comment on column public.productos.ingredientes is
  'Copiados del envase, separados por comas, tal cual.';
comment on column public.productos.revisado is
  'Solo un veterinario pone true. VERDE solo si revisado = true y la especie = seguro.';

-- Seguridad: lectura pública; nada de insertar/editar/borrar desde la app.
-- (Se edita desde el panel de Supabase, que no pasa por RLS.)
alter table public.productos enable row level security;

drop policy if exists "lectura publica productos" on public.productos;
create policy "lectura publica productos"
  on public.productos for select
  to anon, authenticated
  using (true);

revoke all on public.productos from anon, authenticated;
grant select on public.productos to anon, authenticated;

-- Los 2 productos de prueba del equipo (sin ingredientes: rellenarlos desde el panel).
insert into public.productos (ean, nombre, marca, fuente) values
  ('5025659386300', 'Advent calendar. Cupid & Comet. Dog treats', 'Cupid & Comet', 'Envase, equipo Vetta 21-nov'),
  ('8437023562413', null, null, 'Envase, equipo Vetta 21-nov')
on conflict (ean) do nothing;
