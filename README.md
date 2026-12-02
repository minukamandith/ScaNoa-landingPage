# ScaNoa — Landing Page

**Try before you change.**

The marketing website for **ScaNoa**, a smart fitting mirror for clothing stores.

---

## About ScaNoa

Finding the right size is the slowest part of buying clothes in a store. Fitting-room queues get long at peak hours, sizes vary from brand to brand, and shoppers end up carrying several sizes in just to find one that fits.

ScaNoa is a smart fitting station designed to fix that:

- **AI body scan:** a quick camera scan estimates the shopper's body measurements. Shoppers stay fully dressed.
- **Instant garment ID:** an RFID tray recognises every garment placed on it at once, with no barcode scanning.
- **Size recommendation:** each garment's real measurements are compared with the shopper's, and the screen shows whether it fits well, runs tight or runs loose, and which size to pick instead.
- **Virtual fit preview:** an on-screen preview shows how the garment is likely to fit.
- **Privacy by design:** nothing is scanned without consent, no photos are kept, and measurement data is deleted when the session ends.

## About this website

A fast, fully responsive landing page that introduces ScaNoa to shoppers and clothing retailers.

### Page sections

1. **Opening section:** ScaNoa wordmark, introduction and key highlights
2. **The problem:** the everyday frustrations of in-store clothes shopping
3. **How it works:** the three-step ScaNoa experience
4. **Video:** ScaNoa in action
5. **Interactive size demo:** visitors set measurements, pick a garment and size, and see the kind of fit feedback ScaNoa gives
6. **For shoppers and for stores:** benefits for both audiences
7. **Privacy promise:** how ScaNoa handles personal data
8. **Team:** the people behind ScaNoa
9. **FAQ**

Every "Get ScaNoa" button opens a **contact form pop-up** for stores and partners, so visitors never lose their place on the page.

### Website features

- Branded loading screen with the ScaNoa logo
- Contact form in a pop-up window, which slides up from the bottom on phones
- Responsive layout that adapts to screens from small phones to ultra-wide monitors
- Sharp vector wordmark at any screen resolution
- Browser tab icon designed for both light and dark browser themes
- Scroll-triggered animations, with reduced motion for visitors who prefer it
- YouTube video that loads only when played, keeping the page fast
- Accessible markup: semantic HTML, keyboard-friendly navigation and pop-up, and descriptive labels

## Built with

- **HTML5**
- **CSS3:** custom properties, Grid and Flexbox
- **JavaScript:** plain JavaScript, no frameworks or libraries
- **Fonts:** Space Grotesk and Inter, from Google Fonts
- **Google Sheets + Google Apps Script:** stores the messages sent through the contact form

No build step or dependencies.

## Project structure

```
ScaNoa-landingPage/
├── index.html          The landing page
├── styles.css          All styling
├── script.js           Loading screen, navigation, animations, size demo, video, contact pop-up and form
├── README.md
├── google-sheet/
│   └── Code.gs             Saves contact form messages to our Google Sheet
├── Team/                   Team member photos
└── assets/
    ├── logo-full.webp      Full logo with tagline
    ├── logo-mark.webp      Logo emblem
    ├── logo-word.svg       ScaNoa wordmark (vector)
    ├── favicon.svg         Browser tab icon (light and dark themes)
    ├── favicon-light.png   Tab icon for light browser themes
    ├── favicon-dark.png    Tab icon for dark browser themes
    ├── apple-touch-icon.png
    ├── body-scan.webp      Body scan visual
    ├── fit-screen.webp     Fit screen visual
    └── og-image.jpg        Link preview image for social media
```

## Team

ScaNoa is being developed as a second-year Software Development Group Project (SDGP) by:

- Minuka Mandith
- Inuka Ematiyagoda
- Thisal Pathirana
- Sanudhi Wimalasena
- Sihara Perera

---

© 2026 ScaNoa. All rights reserved.
