<div align="center">

# 🐾 Vetta

### ¿Es seguro para tu mascota?

Escanea o busca un alimento o medicamento y descubre al momento si puede ser peligroso para tu **perro** o tu **gato**.

[![3.er premio Techstars Startup Weekend Sevilla](https://img.shields.io/badge/🏆_3.er_premio-Techstars_Startup_Weekend_Sevilla-E8590C?style=for-the-badge)](https://www.sevillaemprendedora.org/biodex-gana-la-32a-edicion-del-techstars-startup-weekend-sevilla-en-el-que-los-participantes-idearon-12-proyectos-emprendedores/)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

**Español** · [English](README.en.md)

<img src="docs/img/demo.gif" width="300" alt="Demo de Vetta">

</div>

> [!WARNING]
> Prototipo informativo creado en un fin de semana. **No sustituye al veterinario.** Los datos mostrados están pendientes de revisión.

---

## 🏆 3.er premio en Techstars Startup Weekend Sevilla

Vetta nació en la **32.ª edición del Techstars Startup Weekend Sevilla** (noviembre de 2026), donde se idearon 12 proyectos en un fin de semana. Quedamos en **tercer lugar**. [Leer la noticia](https://www.sevillaemprendedora.org/biodex-gana-la-32a-edicion-del-techstars-startup-weekend-sevilla-en-el-que-los-participantes-idearon-12-proyectos-emprendedores/)

<p align="center"><img src="docs/img/podio.jpeg" width="640" alt="El equipo de Vetta en el podio con el trofeo del tercer premio"></p>

## ✨ Qué hace

- 📷 **Escáner de código de barras** desde el móvil, sin instalar nada.
- 💊 **Medicamentos**: los identifica en directo con las APIs públicas de la AEMPS (CIMA y CIMAVet).
- 🥫 **Alimentos y piensos**: consulta Open Food Facts y Open Pet Food Facts y cruza los ingredientes con la tabla de alimentos tóxicos del equipo.
- 🔤 **Lectura de ingredientes por foto** con OCR en el propio móvil (Tesseract.js), sin IA de pago.
- 🔍 **Buscador por texto** de alimentos, medicamentos y complementos.
- 👤 **Perfiles de demostración**: dueño, farmacéutico y veterinario (estos dos ven además la ficha técnica oficial). Clave de demo: `1234`.
- ⭐ **Vetta Plus** (maqueta): guía de cuidados y aviso de emergencia que recibe el veterinario.

## 🚦 El semáforo

| Color | Significado |
|:---:|---|
| 🟢 **Verde** | Seguro para esa especie, y solo si el dato está **revisado** por el farmacéutico del equipo |
| 🔵 **Azul** | Medicamento veterinario autorizado para esa especie: úsalo con la pauta de tu veterinario |
| 🟠 **Ámbar** | Precaución, sin revisar o no encontrado: consulta a tu veterinario |
| 🔴 **Rojo** | Peligroso para esa especie |

> **Criterio de diseño:** ante la duda, la app nunca muestra un resultado seguro. Si un producto tiene varios principios activos, manda el peor.

## 📱 Pantallas

| Inicio | Comida | Botiquín |
|:---:|:---:|:---:|
| <img src="docs/img/inicio.png" width="220" alt="Pantalla de inicio"> | <img src="docs/img/chocolate.png" width="220" alt="Resultado de chocolate: peligro"> | <img src="docs/img/ibuprofeno.png" width="220" alt="Resultado de ibuprofeno: peligro"> |

## 🛠️ Tecnologías

| Capa | Herramientas |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui |
| Datos | Supabase (PostgreSQL), datos del equipo en `data/*.json` |
| Fuentes externas | AEMPS (CIMA y CIMAVet), Open Food Facts, Open Pet Food Facts |
| En el móvil | ZXing (códigos de barras), Tesseract.js (OCR) |
| Despliegue | Vercel |

## 🗂️ Estructura

```
app/            páginas y API propia (/api/medicamento, /api/producto, /api/ingredientes)
components/     pantallas: escáner, buscador, resultado, guía, emergencia…
lib/            reglas del semáforo, clientes de AEMPS y Supabase, OCR
data/           datos revisados por el equipo (alimentos, botiquín, principios activos…)
supabase/       esquema y scripts SQL
docs/           documentación de APIs y fuentes, guías del equipo
```

## 🚀 Probarlo en local

```bash
npm install
cp .env.example .env.local   # rellena la URL y la clave anónima de tu proyecto Supabase
npm run dev                  # http://localhost:3000
```

El esquema de la base de datos está en `supabase/schema.sql`.

## 👥 Equipo y mi papel

**Fernando Yucsan Chang Cam** ([@Yucsan](https://github.com/Yucsan)): único desarrollador del equipo, con asistencia de IA (Claude Code). El contenido farmacéutico, su revisión y el pitch son de otros miembros del equipo.

---

<sub>© 2026. Todos los derechos reservados. El código se publica para consulta; no se puede reutilizar, copiar ni redistribuir, ni tampoco sus imágenes y textos, sin permiso.</sub>
