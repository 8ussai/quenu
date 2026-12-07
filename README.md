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

A website for creating digital menus for small businesses. A business builds its menu once and shares it as a QR code: customers scan it and the menu opens on their phone.

موقع لإنشاء منيو رقمي للمشاريع الصغيرة. المشروع يجهّز المنيو مرة وحدة ويشاركه كرمز QR: الزبون بمسحه وبتطلع المنيو على جواله.

[qu-enu.com](https://qu-enu.com)

## Pages

| Page | What it is |
|---|---|
| `/home` | Introduction, the "be part of us" form, and lists of restaurants and markets |
| `/<slug>` | A business's menu, for example `/al-sham-restaurant` |
| `/admin` | Admin panel (password): join requests, menus, QR cards, bills and contracts |

## Built with

MERN: **MongoDB** (local), **Express**, **React** (Vite) and **Node.js**.

```
server/   Express API: models, routes, uploaded images
client/   React website
```

## Running the project

### 1. Install

- [Node.js](https://nodejs.org) 20 or newer
- [MongoDB Community Server](https://www.mongodb.com/try/download/community), running on your computer

### 2. Server

```bash
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quenu
ADMIN_PASSWORD=choose-a-password
```

Optional sample data (one restaurant and one market):

```bash
npm run seed
```

The sample images are not in git. Put three images named `sample-logo.png`, `sample-logo-2.png` and `sample-item.webp` in `server/uploads/`, or the sample menus will show broken images.

Start the server:

```bash
npm run dev
```

It runs on http://localhost:5000. Check http://localhost:5000/api/health shows `{"ok":true}`.

### 3. Client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Calls to `/api` and `/uploads` are passed to the server.

### 4. Before printing QR cards and contracts

QR codes and contracts use the site's address. While developing it is `localhost:5173`, which only works on your computer. Set the real address in `client/.env`, then restart the client:

```
VITE_SITE_URL=https://qu-enu.com
```

## Prices

Prices are fixed in `client/.env`. When creating a menu the admin only chooses a package, and the bill and contract show these numbers:

| | Package 1 (up to 100 items) | Package 2 (100 to 500) | Package 3 (more than 500) |
|---|---|---|---|
| Setup and QR code (once) | 80 JOD | 80 JOD | 80 JOD |
| Installation (once) | 20 JOD | 35 JOD | 50 JOD |
| Subscription (each year) | 50 JOD | 70 JOD | 100 JOD |

## Settings

| What | Where |
|---|---|
| Admin password | `ADMIN_PASSWORD` in `server/.env` |
| Site address in QR codes and contracts | `VITE_SITE_URL` in `client/.env` |
| Prices and packages | `client/.env` |
| Currency | `CURRENCY` in `client/src/config.js` |
| Site text (Arabic and English) | `client/src/translations.js` |
| Contract terms (Arabic and English) | `contractTerms()` in `client/src/components/admin/Contract.jsx` |
| Brand colours | top of `client/src/index.css` |
