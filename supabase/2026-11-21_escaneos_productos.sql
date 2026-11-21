-- Amplía "escaneos" para guardar también productos (piensos, snacks…).
-- Solo AÑADE: no borra filas ni cambia permisos. Se puede ejecutar más de una vez.
-- SQL Editor → pegar todo → Run.

-- 1. Tipo de escaneo (las filas existentes quedan como 'medicamento').
alter table public.escaneos
  add column if not exists tipo text not null default 'medicamento';

alter table public.escaneos drop constraint if exists escaneos_tipo_check;
alter table public.escaneos
  add constraint escaneos_tipo_check check (tipo in ('medicamento', 'producto'));

-- 2. Código de barras del producto (EAN-8 / EAN-13 / GTIN-14).
alter table public.escaneos
  add column if not exists ean text;

alter table public.escaneos drop constraint if exists escaneos_ean_check;
alter table public.escaneos
  add constraint escaneos_ean_check check (ean is null or ean ~ '^[0-9]{8,14}$');

-- 3. El CN deja de ser obligatorio (un producto no tiene CN).
--    Su formato de 6 dígitos se sigue exigiendo cuando viene.
alter table public.escaneos alter column cn drop not null;

-- 4. Coherencia: medicamento → cn; producto → ean.
alter table public.escaneos drop constraint if exists escaneos_codigo_check;
alter table public.escaneos
  add constraint escaneos_codigo_check check (
    (tipo = 'medicamento' and cn is not null)
    or (tipo = 'producto' and ean is not null)
  );

-- Permisos sin cambios: la app (anon) solo puede insertar.

-- ── Para deshacer (solo si hiciera falta) ──
-- alter table public.escaneos drop constraint if exists escaneos_codigo_check;
-- alter table public.escaneos drop column if exists ean;
-- alter table public.escaneos drop column if exists tipo;
-- (y, si no hay filas sin cn) alter table public.escaneos alter column cn set not null;
