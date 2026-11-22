-- DentiCan Pasta Enzimática (Stanvet / Stangest), 22-nov.
-- Perro: seguro (revisado). Gato: 'consultar': la etiqueta dice "Dentífrico para perros" y la ficha
-- técnica de la pasta la indica para perros; para gatos el fabricante tiene DentiCan Soluble.
-- Composición de la ficha técnica de la pasta (riovet.es, Kit Dental DentiCan); comprobar con el envase.
-- SQL Editor → pegar → Run. Se puede ejecutar más de una vez.

insert into public.productos (ean, nombre, marca, ingredientes, perro, gato, notas, fuente, revisado)
values (
  '8436020787805',
  'DentiCan Pasta Enzimática',
  'Stanvet',
  'Composición: glicerina, sílice hidratada, pirofosfato tetrapotásico, sorbitol, papaína, pirofosfato tetrasódico, goma xantana, dióxido de titanio, triclosán, sacarina sódica, aroma de vainilla, metilparabeno sódico, EDTA disódico, caolín, agua.',
  'seguro',
  'consultar',
  'Dentífrico enzimático para perros (higiene dental). Para gatos, el fabricante tiene DentiCan Soluble.',
  'Ficha técnica del fabricante + envase, equipo Vetta 22-nov',
  true
)
on conflict (ean) do update set
  nombre = excluded.nombre,
  marca = excluded.marca,
  ingredientes = excluded.ingredientes,
  perro = excluded.perro,
  gato = excluded.gato,
  notas = excluded.notas,
  fuente = excluded.fuente,
  revisado = excluded.revisado;
