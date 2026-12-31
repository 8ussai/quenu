<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="client/public/logo/logo-en-light.svg">
    <img src="client/public/logo/logo-en.svg" alt="quenu" height="80">
  </picture>
  &nbsp;&nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="client/public/logo/logo-ar-light.svg">
    <img src="client/public/logo/logo-ar.svg" alt="كوينو" height="80">
  </picture>
</p>

# quenu · كوينو

**Digital menus for small restaurants, cafés and markets.** A business gets its menu online once and shares it as a QR code. Customers scan the code and the menu opens on their phone, in Arabic or English. No app to install.

**منيو رقمي للمطاعم والكافيهات والمحلات الصغيرة.** المشروع يجهّز المنيو مرة وحدة ويشاركه كرمز QR: الزبون بمسحه وبتطلع المنيو على جواله، بالعربي أو بالإنجليزي، بدون أي تطبيق.

🌐 [qu-enu.com](https://qu-enu.com) · 🛠️ Developer guide: [DEVELOPMENT.md](DEVELOPMENT.md)

---

## What it does

**For customers**
- Scan a QR code at the table and the menu opens straight away.
- The menu is in Arabic or English, with light and dark mode. It follows the phone's settings and can be switched.
- A QR code at the bottom of the menu lets them share it with someone else.

**For businesses**
- A menu in the business's own colour, with its logo, categories, photos and prices.
- A printable QR card for tables and the shop window.
- Three packages by menu size (up to 100 items, up to 500, and no limit).

**For the quenu team (admin panel)**
- Join requests from the website, marked new or done.
- Create and edit menus. The colour picker previews the menu in light and dark mode.
- QR cards, bills and contracts, printable in Arabic or English.
- Each menu shows when its subscription ends; expired menus go offline by themselves.

## Screenshots

The businesses, people and requests shown are made-up sample data.

### The menu on a phone

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/menu-cafe-en.png" alt="Cafe menu in English, light mode"><br><sub>List layout, English</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/menu-cafe-ar-dark.png" alt="The same cafe menu in Arabic, dark mode"><br><sub>Same menu, Arabic and dark</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/menu-burger-en.png" alt="Burger restaurant menu with a photo grid"><br><sub>Grid layout</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/menu-kitchen-ar.png" alt="Restaurant menu in Arabic with large photos"><br><sub>Large photos, Arabic</sub></td>
  </tr>
</table>

### The menu on a laptop

<img src="docs/screenshots/menu-laptop.png" alt="Cafe menu on a laptop, with search, categories and QR code at the side">

### The website

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/home-en.png" alt="Home page in English, light mode"><br><sub>English, light</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/home-ar-dark.png" alt="Home page in Arabic, dark mode"><br><sub>Arabic, dark</sub></td>
  </tr>
</table>

### The admin panel

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/admin-design.png" alt="Menu design settings beside a live phone preview"><br><sub>Menu design with a live preview</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/admin-businesses.png" alt="List of menus with their subscription status"><br><sub>Menus and subscriptions</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/admin-qr.png" alt="Printable QR card"><br><sub>Printable QR card</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/admin-bill.png" alt="Invoice preview"><br><sub>Bill, in Arabic or English</sub></td>
  </tr>
  <tr>
    <td align="center" width="100%"><img src="docs/screenshots/admin-requests.png" alt="Join requests from the website"><br><sub>Join requests</sub></td>
  </tr>
</table>

## Built with

| Part | Technology |
|---|---|
| Frontend | React 19, React Router, Vite |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Uploads | Multer (images on disk) |
| Security | Helmet, express-rate-limit |

A MERN app: one Express server answers the API and also serves the built React site.

## Engineering highlights

For anyone reviewing the code:

- **Two languages, two directions.** The whole site, the menus and the printed bills and contracts switch between Arabic (right to left) and English (left to right). Business, category and item names are stored in both languages, and each falls back to the other when one is missing.
- **One colour, a full theme.** The admin picks any colour. The menu works out the rest for light and dark mode and adjusts text colours until they meet the WCAG 4.5 : 1 contrast ratio.
- **Checked on both sides.** Package item limits, slugs and prices are checked in the admin form and again on the server, so the API can't be used to get around them.
- **Security reviewed.** A code review found these issues, and each fix was tested with requests made to break it:
  - Uploads accept only image files, and the server names them itself.
  - File deletion is limited to the uploads folder, and only removes images no other menu uses.
  - Wrong admin passwords and join requests are rate limited.
  - Request bodies are checked field by field, so visitors can't set fields they shouldn't.
  - Security headers and a Content Security Policy are set.
- **Load tested.** A typical 30-item menu handled about 700–1,300 requests a second on a single Node process on a developer laptop, with no errors at 500 simultaneous connections. Responses are gzipped (a 500-item menu goes from 106 KB to about 4 KB), and images and built files are cached for a year.

## Project status

The site works from start to finish, but it's still being finished. Known limits:

- **One admin password.** The admin panel has a single shared password, not separate user accounts.
- **Unit tests only.** They cover the logic of the client and the server and run on every push. Pages and database calls are still tested by hand.
- **Large menus are slow to send.** Menus of 500+ items and the full business list are the slowest requests. The fix (lighter database reads) is planned.

## For developers

Setup, settings, the API, the data model and deployment notes are in **[DEVELOPMENT.md](DEVELOPMENT.md)**.

Quick start:

```bash
# MongoDB must be running locally
cd server && npm install && npm run dev     # API on http://localhost:5000
cd client && npm install && npm run dev     # site on http://localhost:5173
```

`server/.env` needs `PORT`, `MONGO_URI` and `ADMIN_PASSWORD`. See [DEVELOPMENT.md](DEVELOPMENT.md#settings).
