# 🌿 Tena Touch — Premium Ethiopian Wellness Spa

A responsive, bilingual (English & Amharic) front-end website for a luxury massage and wellness spa based in Addis Ababa. This project showcases a modern, elegant user interface tailored for the wellness industry, complete with an interactive booking system and seamless language switching.

![Tena Touch Preview](assets/images/hero_spa.png) *(Note: Replace with an actual screenshot of your homepage if you prefer)*

## ✨ Features

* **Bilingual Support (i18n):** Full localization in English and Amharic using vanilla JavaScript. User preferences are saved in `localStorage` for a seamless experience across all pages.
* **Responsive Design:** A fluid layout that looks beautiful on desktops, tablets, and mobile devices, featuring a custom mobile navigation menu.
* **Ambient Music Player:** An integrated background music toggle to enhance the user experience and set a relaxing spa atmosphere.
* **WhatsApp Booking:** The reservation form validates input, limits time slots to opening hours, and hands the request to WhatsApp as a ready-to-send message — no backend required.
* **Modern CSS Animations:** Smooth scroll effects, fade-ins, and staggered animations to create a premium feel.

## 🚀 Before Going Live

Replace these placeholders with the spa's real details:

| What | Where |
|---|---|
| WhatsApp number for bookings | `SPA_CONFIG.whatsappNumber` at the top of `js/main.js` |
| Phone number (`+251 911 000 000`) | Footers, contact page, and the JSON-LD block in `index.html` |
| Site domain (`https://tenatouch.com`) | `canonical` / `og:` tags in each page's `<head>`, `robots.txt`, `sitemap.xml` |
| Social links (Instagram, Facebook, TikTok) | `contact.html` (currently `href="#"`) |
| Privacy Policy link | Footer of `index.html` and `js/lang.js` (`footer.made.privacy`) |
| Testimonials, therapist names and claims ("8+ years", "5-star rated") | `index.html`, `about.html`, `booking.html`, `js/lang.js` |

Have a native Amharic speaker review `js/lang.js`, including the Amharic rendering of the brand name.

## 🛠️ Built With

* **HTML5** (Semantic markup, accessible design)
* **CSS3** (CSS Variables, Flexbox, CSS Grid, Custom Animations)
* **Vanilla JavaScript** (DOM Manipulation, `localStorage` for language state, event listeners)
* **No External Frameworks:** Completely custom-built for optimal performance and lightweight loading.

## 📂 Project Structure

```text
├── assets/
│   └── images/          # High-quality spa and wellness imagery
├── css/
│   └── style.css        # Global styles, variables, and responsive media queries
├── js/
│   ├── main.js          # Core functionality (nav, music toggle, form validation)
│   └── lang.js          # Translation dictionary and language switcher logic
├── index.html           # Homepage
├── services.html        # Detailed treatment offerings & pricing
├── about.html           # Brand story, mission, and therapist profiles
├── gallery.html         # Visual journey of the spa
├── contact.html         # Location, FAQ, and social links
├── booking.html         # Interactive reservation form
└── README.md            # Project documentation
