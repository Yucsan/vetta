-- Ficha de GastroCare (Fatro) copiada del envase (fotos del 21-nov).
-- Sin instrucciones de uso ni cantidades a administrar: Vetta no da dosis.
-- SQL Editor → pegar → Run. Si la fila no existe, la crea.

insert into public.productos (ean, nombre, marca, ingredientes, notas, fuente)
values (
  '8437023562413',
  'GastroCare 50 ml',
  'Fatro',
  'Composición: glucosamina, glicerina, levaduras (Saccharomyces cerevisiae), sulfato de condroitina, productos derivados del procesamiento de Vaccinium macrocarpon, ácido hialurónico. Aditivos: conservantes; estabilizadores: alginato de sodio (1d401); aditivos sensoriales: extracto de Glycyrrhiza glabra L.; aditivos nutricionales: quelato de zinc de glicina, hidrato (3b607).',
  'Alimento complementario para perros y gatos para proteger y apoyar la función gástrica.',
  'Envase, equipo Vetta 21-nov'
)
on conflict (ean) do update set
  nombre = excluded.nombre,
  marca = excluded.marca,
  ingredientes = excluded.ingredientes,
  notas = excluded.notas,
  fuente = excluded.fuente;
-- perro / gato se quedan en 'consultar' y revisado = false hasta que lo valide Jesús.
