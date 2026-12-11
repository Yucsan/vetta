<div align="center">

# 🐾 Vetta

### Is it safe for your pet?

Scan or search a food or medicine and find out instantly whether it may be dangerous for your **dog** or **cat**.

[![3rd prize Techstars Startup Weekend Sevilla](https://img.shields.io/badge/🏆_3rd_prize-Techstars_Startup_Weekend_Sevilla-E8590C?style=for-the-badge)](https://www.sevillaemprendedora.org/biodex-gana-la-32a-edicion-del-techstars-startup-weekend-sevilla-en-el-que-los-participantes-idearon-12-proyectos-emprendedores/)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

[Español](README.md) · **English**

<img src="docs/img/demo.gif" width="300" alt="Vetta demo">

</div>

> [!WARNING]
> Informational prototype built in one weekend. **It does not replace a vet.** The data shown is pending review. The app interface is in Spanish.

---

## 🏆 3rd prize at Techstars Startup Weekend Sevilla

Vetta was born at the **32nd Techstars Startup Weekend Sevilla** (November 2026), where 12 projects were created over one weekend. We finished **third**. [Read the news article (Spanish)](https://www.sevillaemprendedora.org/biodex-gana-la-32a-edicion-del-techstars-startup-weekend-sevilla-en-el-que-los-participantes-idearon-12-proyectos-emprendedores/)

<p align="center"><img src="docs/img/podio.jpeg" width="640" alt="The Vetta team on stage with the third prize trophy"></p>

## ✨ What it does

- 📷 **Barcode scanner** in the mobile browser, nothing to install.
- 💊 **Medicines**: identified live through the public APIs of the Spanish Medicines Agency, AEMPS (CIMA and CIMAVet).
- 🥫 **Food and pet food**: looks them up in Open Food Facts and Open Pet Food Facts and checks the ingredients against the team's table of toxic foods.
- 🔤 **Ingredients from a photo** with on-device OCR (Tesseract.js), no paid AI.
- 🔍 **Text search** for foods, medicines and supplements.
- 👤 **Demo profiles**: owner, pharmacist and vet (the last two also see the official product sheet). Demo key: `1234`.
- ⭐ **Vetta Plus** (mock-up): care guide and an emergency alert that the vet receives.

## 🚦 The traffic light

| Colour | Meaning |
|:---:|---|
| 🟢 **Green** | Safe for that species, and only if the entry has been **reviewed** by the team's pharmacist |
| 🔵 **Blue** | Veterinary medicine authorised for that species: use it as your vet prescribes |
| 🟠 **Amber** | Caution, not reviewed or not found: ask your vet |
| 🔴 **Red** | Dangerous for that species |

> **Design rule:** when in doubt, the app never shows a safe result. If a product has several active ingredients, the worst one wins.

## 📱 Screens

| Home | Food | Home medicine |
|:---:|:---:|:---:|
| <img src="docs/img/inicio.png" width="220" alt="Home screen"> | <img src="docs/img/chocolate.png" width="220" alt="Chocolate result: danger"> | <img src="docs/img/ibuprofeno.png" width="220" alt="Ibuprofen result: danger"> |

## 🛠️ Tech stack

| Layer | Tools |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui |
| Data | Supabase (PostgreSQL), team data in `data/*.json` |
| External sources | AEMPS (CIMA and CIMAVet), Open Food Facts, Open Pet Food Facts |
| On the phone | ZXing (barcodes), Tesseract.js (OCR) |
| Deployment | Vercel |

## 🗂️ Structure

```
app/            pages and own API (/api/medicamento, /api/producto, /api/ingredientes)
components/     screens: scanner, search, result, guide, emergency…
lib/            traffic-light rules, AEMPS and Supabase clients, OCR
data/           team-reviewed data (foods, medicines, active ingredients…)
supabase/       schema and SQL scripts
docs/           API and source documentation, team guides
```

## 🚀 Run it locally

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project URL and anon key
npm run dev                  # http://localhost:3000
```

The database schema is in `supabase/schema.sql`.

## 👥 Team and my role

**Fernando Yucsan Chang Cam** ([@Yucsan](https://github.com/Yucsan)): the team's only developer, with AI assistance (Claude Code). The pharmaceutical content, its review and the pitch were done by other team members.

---

<sub>© 2026. All rights reserved. The code is published for reference only; it, its images and texts may not be reused, copied or redistributed without permission.</sub>
