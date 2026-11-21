# Vetta – Antiparasitarios (pipetas, collares, sprays)

## Archivos
- `principios_activos.json` (nuevo): regla de seguridad por principio activo y especie.
- `productos.json`: 56 presentaciones de 10 marcas (Advantix, Vectra 3D, Frontline Tri-Act, Scalibor, Frontline Combo, Advocate, Seresto, Bravecto/Bravecto Plus, Effipro/Effipro Duo, Stronghold/Stronghold Plus), **todas verificadas** en CIMA Vet o en la UPD de la EMA (`url_fuente` en cada una). Campos:
  - `especies`: lista, p. ej. ["perro"] o ["gato","perro"] (Seresto ≤8 kg, Stronghold 15 mg y Effipro spray valen para los dos)
  - `peso_min_kg` / `peso_max_kg`: null = sin límite por ese lado
  - `principios_activos`: ids de principios_activos.json
  - `no_usar_en_gatos`: true en los productos de perro cuya ficha lo prohíbe
  - `forma`: pipeta | collar | spray
  - `tipo`, `pais_origen`, `autorizado_es`, `fuente`, `url_fuente`, `verificado`, `nota` (opcional, enséñala debajo del resultado)
  - `ean`: null. Rellénalo escaneando las cajas reales (o deja que el flujo de "no encontrado" los guarde).

## Cómo crece la base de datos (sin trabajo manual)
1. Cada EAN desconocido se guarda en `ean_desconocidos`.
2. Jesús pasa la lista a la IA, que consulta CIMA Vet (España) o la UPD de la EMA (resto de la UE) y devuelve la entrada JSON nueva.
3. Después del evento: importar el Nomenclátor Veterinario de la AEMPS (descarga oficial) para cargar todos los medicamentos autorizados en España de una vez.

## Lógica
1. Escanea EAN → está en `productos.json`:
   - La especie de la mascota no está en `especies` → ROJO: "Este producto es para perro, no para gato." (o al revés). Si además `no_usar_en_gatos` y la mascota es gato → "Puede ser mortal" + "Llama a tu veterinario".
   - Lleva un principio activo con `gato.nivel = peligro` y la mascota es gato → ROJO + "Llama a tu veterinario".
   - Peso fuera de `peso_min_kg`–`peso_max_kg` → ÁMBAR: "No es para el peso de tu mascota."
   - Alerta "Mi casa": si en casa hay gato y el producto lleva permetrina/deltametrina/cipermetrina/amitraz → "Tienes gato en casa: evita el contacto los primeros días."
2. Escanea EAN → NO está (p. ej. código italiano 80–83, Amazon):
   - Pantalla "Todavía no tenemos este producto". Nunca una pantalla vacía.
   - Pregunta: "¿Qué principio activo pone en la caja?" → desplegable de `principios_activos.json` + "No lo sé".
   - Aplica la regla de ese principio activo para la especie de la mascota.
   - "No lo sé" → ÁMBAR: "Llévala a tu farmacia Vetta y te la revisamos." + botón de farmacia.
   - Guarda el EAN desconocido en local (lista `ean_desconocidos`) para añadirlo después.
3. La búsqueda por texto también busca en `principios_activos.json` (nombre + sinónimos, sin tildes).

## Nunca
- Ni dosis, ni "sin receta". No cambies textos sin Jesús.

## Prioridad
Imprescindible: el flujo de no encontrado (paso 2), porque forma parte del pitch.
