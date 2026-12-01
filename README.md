# 🦷 Pretty Smile — Dental Clinic & Smile Studio

**Pretty Smile** is a modern, fast and fully static dental clinic & smile studio landing page, built with a **zero-dependency** modular architecture.

The project started as a **pixel-faithful clone of the "Dentaire" HTML template** (by **AwaikenThemes**) and evolved through an incremental **Part 2** with functional and branding features, always keeping the modular structure so any section can be added or removed without friction.

🌐 **Site description / Descripción del sitio**

Pretty Smile presents a dental practice that offers welcoming, attentive and top-standard oral care: general, aesthetic and specialist therapies, with an appointment flow, clinic visit section, team, testimonials, blog, FAQ and contact modules.

🎯 **Target audience / Público objetivo**

- **EN:** patients looking for dental / cosmetic / specialist oral care, and dental practices wanting a modern landing page.
- **ES:** pacientes que buscan atención dental, estética oral o cuidados bucales superiores, y clínicas odontológicas que quieren una landing moderna.

---

## ✨ Features / Funcionalidades

### Part 1 — Exact clone
- 19 HTML pages + `css/`, `js/`, `images/`, `webfonts/`, favicon.
- Zero-dependency Node build system (placeholders `{{menu}}`, `{{slot:*}}`, `{{site.*}}`).
- Modular source layout: `src/{data,partials,modules,pages}`.
- QA pipeline comparing `dist/` vs accepted base (`reference/part2/`) + original mirror (`reference/original/`).

### Part 2 — Implemented
- **Back-to-top** button (module `back-to-top`).
- **WhatsApp floating button** (module `whatsapp-float`, `wa.me` link).
- **EN/ES language toggle** (module `language-toggle` + translations in `src/data/translations.json`).
- **Contact form** functional: service selector, phone validation (7–15 digits), lead storage, configurable endpoint, `?service=` prefill.
- **All booking CTAs** point to the contact form (`contact.html#contact-form`).
- **Map** centered on San Francisco, CA (`248 King Street, San Francisco, CA 94107, USA`).
- **Clinic visit section** parallax fixed (image `135%`, `background-position` progress, no gray blocks).
- **Auto footer year** (`#footer-year` → current year).
- **Jonathan Toro credit** in footer (`images/jt.jpg`, link to `https://jon-torlen.github.io/`).

---

## 🛠️ Tech stack / Tecnologías utilizadas

| Area | Tecnología |
|---|---|
| Markup | HTML5 |
| Styles | CSS3, Bootstrap 4, Font Awesome 6, Swiper, Animate.css, Magnific Popup, custom CSS |
| Scripts | Vanilla JS (ES5 IIFE) + jQuery 3 + Bootstrap JS, Swiper, Waypoints, CounterUp, Magnific Popup, Lenis, GSAP + ScrollTrigger + SplitText, WOW.js, SlickNav, YTPlayer |
| Build / serve / QA | Node.js ≥ 18 (zero dependencies), zero npm packages |
| Tooling | `npm.cmd run build`, `npm.cmd run serve`, `npm.cmd run qa`, `node tools/module-toggle.mjs add|remove <id>` |
| Assets | Images (JPG/SVG/PNG), Webfonts (TTF/WOFF2), video, Google Fonts, Google Maps, YouTube |

---

## 🚀 Getting started / Cómo ejecutar

```bash
git clone <repo-url>
cd pretty-smile

npm.cmd run build    # genera dist/
npm.cmd run serve    # http://localhost:4173/
npm.cmd run qa       # QA: dist/ vs reference/part2/
```

---

## 🖼️ Screenshots / Capturas

| Home | Visit clinic / fondo |
|---|---|
| ![Pretty Smile home](qa/part2-final-light.png) | ![Visit clinic](qa/visit-final-full.png) |

## 🎬 Site tour / Recorrido del sitio

![Pretty Smile — site tour](pretty-smile-tour.gif)

---

## 📄 Notes / Notas

- Original template: **Dentaire — Dentist & Dental Clinic HTML Template** by **AwaikenThemes** (Awaiken). Documentation: `https://html.awaikenthemes.com/dentaire/documentation/index.html`.
- Third-party libraries keep their own licenses (Bootstrap, Font Awesome, Swiper, Animate.css, Magnific Popup, Lenis, GSAP, etc.).
- The original `documentation/` folder is not published; PHP files are not included (forms are front-end only).
