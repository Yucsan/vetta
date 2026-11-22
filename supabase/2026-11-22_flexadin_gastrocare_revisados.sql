-- Productos revisados por Jesús (22-nov) para la demo.
-- Flexadin Young Dog Maxi: seguro en perro; en gato 'consultar' (el fabricante lo etiqueta solo para perros).
-- GastroCare: seguro en perro; en gato 'consultar' (Jesús lo ha validado solo para perros).
-- Composición copiada del envase. Sin dosis: Vetta no da pautas.
-- SQL Editor → pegar → Run. Se puede ejecutar más de una vez.

insert into public.productos (ean, nombre, marca, ingredientes, perro, gato, notas, fuente, revisado)
values (
  '3605874644083',
  'Flexadin Young Dog Maxi',
  'Vetoquinol',
  'Composición: levadura de cerveza, glicerina, celulosa en polvo, glucosamina HCl 11 %, sulfato de condroitina 11 %, aceite de linaza (fuente de omega 3), hígado de pollo en polvo, aceite de pescado (fuente de omega 3), pectina, sacarosa, maltodextrina, sulfato de calcio dihidrato. Aditivos: emulsionantes, estabilizantes, espesantes y gelificantes: goma arábiga E414 (acacia), alginato de sodio (1d401); aromatizantes: Harpagophytum procumbens; aditivos nutricionales: vitamina E (acetato de all-rac-alfa-tocoferilo, 3a700); oligoelementos: manganeso (sulfato manganoso monohidratado, 3b503); conservantes; antioxidantes.',
  'seguro',
  'consultar',
  'Alimento complementario para perros: apoyo articular. El fabricante lo indica solo para perros.',
  'Envase, equipo Vetta 22-nov',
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

update public.productos
set perro = 'seguro', gato = 'consultar', revisado = true
where ean = '8437023562413';
