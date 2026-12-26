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
- **No automated tests yet.** Testing so far has been by hand and with load-test scripts.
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
