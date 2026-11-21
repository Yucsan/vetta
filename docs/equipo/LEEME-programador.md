# Vetta – Datos de comida y botiquín

## Qué es
- `alimentos.json`: 33 alimentos. `botiquin.json`: 27 productos del botiquín de casa. Mismo esquema que la especificación (apartado 3) más `fuentes` (ids de fuente) y `revisado`.
- `fuentes.json`: catálogo de fuentes (nombre + URL).

## Cómo usarlo
1. Carga los archivos en local al arrancar. **No llames a webs externas al escanear.**
2. Búsqueda: compara con `nombre` + `sinonimos`, sin distinguir mayúsculas ni tildes ("jamón" = "jamon").
3. Enseña el resultado de la especie de la mascota activa (`perro` / `gato`). Si en casa hay las dos, enseña las dos.
4. Al pie de cada resultado: "Fuentes: Revisión farmacéutica Vetta · ASPCA · OCU" (nombres de `fuentes.json`, enlaces pulsables).
5. Si `urgencia` es true: botón rojo "Llama a tu veterinario".
6. Escáner: un EAN apunta a un producto de `productos.json`, y ese producto apunta a un alimento con `enlaza_a` (p. ej. una lata de sardinas en aceite → `sardinas_aceite`).
7. Mientras `revisado` sea false, enseña la etiqueta "Pendiente de revisión" solo en la versión de demo.

## Niveles
peligro (rojo) · precaucion (ámbar) · ocasional (verde) · seguro_externo (verde) · solo_veterinario (ámbar).

## Nunca
- Ni dosis ni cantidades en gramos.
- Nunca el texto "sin receta".
- No cambies los mensajes sin Jesús.
