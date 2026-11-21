# Vetta – Modo farmacia (integración en 30 min)

Vetta es dual: el **dueño** pregunta y la **farmacia** resuelve en el mostrador. El veterinario es nuestro aliado: Vetta deriva al veterinario en todo lo que no es de farmacia.

## Qué NO hace falta
- Ni login en CIMA Vet (es público y gratuito) ni API: usamos los JSON que ya tienes.
- Ni backend: el modo farmacia es otra vista de la misma app.

## 1. Entrar en modo farmacia (5 min)
- En Ajustes: interruptor "Soy farmacia" + PIN de 4 cifras (para la demo: 1234).
- Guarda `modo: "farmacia"` y el nombre de la farmacia en localStorage.
- Cabecera con etiqueta verde "Farmacia".

## 2. Buscador de mostrador (10 min)
Misma búsqueda (nombre + sinónimos + principio activo, sin tildes) sobre `productos.json`, `principios_activos.json`, `botiquin.json` y `alimentos.json`.
Ficha de producto en modo farmacia, en este orden:
1. **Especies**: chips Perro / Gato. Si `no_usar_en_gatos` → banda roja "NO USAR EN GATOS — puede ser mortal".
2. **Bandas de peso** de esa marca: lista de todas las presentaciones (`peso_min_kg`–`peso_max_kg`) para elegir la correcta.
3. **Principios activos** con su nivel por especie (de `principios_activos.json`).
4. `nota` si existe.
5. Botón **"Ver ficha en CIMA Vet"** → abre `url_fuente` (aquí el farmacéutico ve condiciones de dispensación, contraindicaciones y posología oficial).
6. Botón **"Derivar al veterinario"** (punto 4).

Vetta no muestra dosis: la posología es la de la ficha oficial.

## 3. Guía de mostrador (5 min)
- Nueva pestaña "Mostrador" con `mostrador.json` (12 situaciones frecuentes).
- Cada tarjeta: situación, nivel (color), lista "Qué hacer", frase para el cliente (en cursiva) y, si `derivar` es true o "si_duda", el botón de derivar.
- Si la situación tiene `productos_relacionados`, enlázalos.

## 4. Derivar al veterinario (10 min)
Botón que genera una nota y la comparte (Web Share API; si no hay, copiar al portapapeles):

```
Nota de derivación – Farmacia [nombre]
Mascota: [especie], [peso] kg
Motivo: [situación o producto consultado]
Lo que se ha comprobado en farmacia: [texto libre opcional]
Se recomienda valoración veterinaria.
```
- Sin datos personales del dueño en la nota.
- Nunca comisiones ni contraprestación entre farmacia y veterinario: solo información para el paciente.

## 5. Para la demo
1. Modo dueño: "paracetamol → gato" → rojo → "Tu farmacia Vetta".
2. Modo farmacia: buscar "Advantix" → banda roja "NO USAR EN GATOS" → bandas de peso → "Ver ficha en CIMA Vet".
3. Mostrador: situación m01 → frase para el cliente → "Derivar al veterinario" → nota compartida.

## Pendiente (no para hoy)
- Campo `receta` (sujeto o no a prescripción veterinaria) en cada producto: se rellena desde CIMA Vet. Hoy, el botón "Ver ficha" cubre ese dato.
- Cargar el Nomenclátor Veterinario de la AEMPS para tener todos los medicamentos autorizados en España.
