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
│   ├── images/          # High-quality spa and wellness imagery
│   └── favicon.svg      # Site icon
├── css/
│   └── style.css        # Global styles, variables, components, and responsive media queries
├── js/
│   ├── main.js          # Core functionality (nav, booking form, lightbox, testimonials)
│   └── lang.js          # Translation dictionary and language switcher logic
├── partials/
│   ├── header.html      # Shared navbar + mobile menu (source of truth)
│   └── footer.html      # Shared footer + floating buttons (source of truth)
├── tools/
│   └── build-layout.js  # Copies the partials into every page
├── index.html           # Homepage
├── services.html        # Detailed treatment offerings & pricing
├── about.html           # Brand story, mission, and therapist profiles
├── gallery.html         # Visual journey of the spa
├── contact.html         # Location, FAQ, and social links
├── booking.html         # Interactive reservation form
├── robots.txt / sitemap.xml
└── README.md            # Project documentation
```

## ✏️ Editing the Header or Footer

The navbar, mobile menu, footer and floating buttons are identical on every page. Don't edit them inside the pages; edit `partials/header.html` or `partials/footer.html`, then run (Node.js, no install needed):

```bash
node tools/build-layout.js           # update all pages
node tools/build-layout.js --check   # verify nothing is out of date (exit code 1 if it is)
```

The script marks the current page's nav link as active, gives the booking page a solid navbar, and leaves the floating "Book Now" button off the booking page. The pages remain plain static HTML, so there is still no build step to deploy.

## 🎨 Styling Conventions

* Use classes in `css/style.css`, not `style="…"` attributes. The only inline styles left are each page's hero background image and two image filters on the about page.
* Colours come from the CSS variables in `:root`. For small text on light backgrounds use `--gold-text` (not `--gold`), which keeps contrast at WCAG AA.
* Text inside `js/lang.js` replaces the element's HTML when the language changes, so keep markup there free of inline styles too.
