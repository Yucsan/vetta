# Vetta – Alcance completo para la demo del domingo (léelo primero)

Vetta = "el Yuka de las mascotas". El dueño pregunta o escanea → respuesta por especie (perro / gato) → farmacia adherida más cercana.
La app es gratis para el dueño. Pagan las farmacias. Las marcas nunca pagan. Vetta nunca da dosis.

## Módulos

| # | Módulo | Archivo de datos | Prioridad | Estado |
|---|---|---|---|---|
| M1 | Perfil de mascota (especie, nombre, peso, edad, "Mi casa" = perro + gato) | localStorage `mascota` | Imprescindible | Especificación, apartado 3 |
| M2 | Búsqueda por texto (nombre + sinónimos, sin tildes ni mayúsculas) en TODOS los archivos | todos los JSON | Imprescindible | — |
| M3 | Comida de la mesa | `alimentos.json` (33) | Imprescindible | Listo |
| M4 | Botiquín de casa (medicamentos de personas, antisépticos, cremas) | `botiquin.json` (27) | Imprescindible | Listo |
| M5 | Productos veterinarios: pipetas, collares, comprimidos | `productos.json` (56) + `principios_activos.json` (15) | Imprescindible | Listo: 10 marcas verificadas en CIMA Vet / EMA |
| M6 | Escáner EAN-13 + **flujo de producto no encontrado** | `productos.json` | Imprescindible | Ver LEEME-pipetas.md |
| M7 | Pantalla de resultado + "Llama a tu veterinario" (urgencia) + "Tu farmacia Vetta" | `farmacias.json` | Imprescindible | Especificación |
| M8 | Complementos (nota A–D por especie) | `complementos.json` | Muy deseable | Pendiente: lo genera la IA |
| M9 | Guía de cuidados perro + gato (premium) | `guia.json` (dentro de guia/index.html) | Muy deseable | Lista |
| M10 | Recordatorios (el dueño pone las fechas; Vetta solo recuerda) | localStorage | Deseable | Especificación |
| M12 | **Modo farmacia**: buscador de mostrador, guía de mostrador, derivar al veterinario | `mostrador.json` (12) + los mismos JSON | Imprescindible | Ver LEEME-modo-farmacia.md |
| M11 | Panel "¿Cómo se usa?" + pestaña Ayuda | — | Imprescindible | Especificación |

## Niveles (todos los archivos)
peligro (rojo #D70015) · precaucion (ámbar #B25000) · ocasional (verde) · seguro_externo (verde, "uso externo") · solo_veterinario (ámbar) · no_aplica (gris)

## Archivos del paquete
- `alimentos.json`, `fuentes.json`, `LEEME-programador.md` → comida
- `botiquin.json` → botiquín (mismo esquema que comida)
- `productos.json`, `principios_activos.json`, `LEEME-pipetas.md` → pipetas y productos veterinarios, flujo de no encontrado
- `mostrador.json`, `LEEME-modo-farmacia.md` → modo farmacia
- `guia/index.html` → guía de cuidados (pasa el objeto `D` a `guia.json`)

## Reglas generales
1. Los datos son JSON locales. Nunca consultes webs externas al escanear.
2. Cada resultado muestra "Fuentes: …" al pie.
3. Si en casa hay perro y gato, enseña siempre las dos especies.
4. Producto desconocido → nunca pantalla vacía → pregunta el principio activo → o manda a la farmacia.
5. Ni dosis, ni gramos, ni "sin receta". No cambies textos sin Jesús.
6. Mientras `revisado: false`, muestra "Pendiente de revisión" en la versión de demo.

## Orden de trabajo hoy
1. M1 + M2 + M3 + M4 + M7 (demo básica: "paracetamol → gato" tiene que funcionar)
2. M12 modo farmacia + M6 flujo de no encontrado (los dos forman parte del pitch)
3. M5 productos veterinarios
4. M9 guía, M8 complementos, M10 recordatorios
