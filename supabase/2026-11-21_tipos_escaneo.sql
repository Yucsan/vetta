-- Tipos de escaneo más detallados para las métricas.
-- Solo AMPLÍA los valores permitidos: las filas antiguas ('medicamento', 'producto') se quedan igual.
-- Se puede ejecutar más de una vez. SQL Editor → pegar todo → Run.
--
--   medicamento_humano       → encontrado en CIMA
--   medicamento_veterinario  → encontrado en CIMA Vet
--   producto_mascota         → nuestra tabla `productos` u Open Pet Food Facts
--   alimento_humano          → Open Food Facts (leche, Cola Cao…)
--   no_registrado            → no aparece en ninguna parte (CN o código de barras)

alter table public.escaneos drop constraint if exists escaneos_tipo_check;
alter table public.escaneos
  add constraint escaneos_tipo_check check (tipo in (
    'medicamento', 'producto',                              -- antiguos
    'medicamento_humano', 'medicamento_veterinario',
    'producto_mascota', 'alimento_humano', 'no_registrado'
  ));

alter table public.escaneos drop constraint if exists escaneos_codigo_check;
alter table public.escaneos
  add constraint escaneos_codigo_check check (
    (tipo in ('medicamento', 'medicamento_humano', 'medicamento_veterinario') and cn is not null)
    or (tipo in ('producto', 'producto_mascota', 'alimento_humano') and ean is not null)
    or (tipo = 'no_registrado' and (cn is not null or ean is not null))
  );

-- Consulta útil para el pitch:
-- select tipo, count(*) as escaneos from public.escaneos group by tipo order by escaneos desc;
