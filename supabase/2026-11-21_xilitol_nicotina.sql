-- Añade 2 filas BORRADOR a principios_activos (ejecutar en SQL Editor → Run).
-- xilitol: se cruza con los EXCIPIENTES (p. ej. chicles Nicorette, comprimidos bucodispersables).
-- nicotina: principio activo de chicles y parches.
-- Si ya existen, no hace nada.
insert into public.principios_activos (nombre, perro, gato, notas, fuente, revisado) values
  ('xilitol',  'peligroso', 'consultar', 'BORRADOR, pendiente de revisión veterinaria. Edulcorante (E-967) presente como excipiente; tóxico en perros según la dosis.', 'Borrador equipo Vetta', false),
  ('nicotina', 'peligroso', 'peligroso', 'BORRADOR, pendiente de revisión veterinaria. Chicles y parches para dejar de fumar.', 'Borrador equipo Vetta', false)
on conflict (nombre) do nothing;
