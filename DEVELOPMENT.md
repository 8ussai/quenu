# quenu: developer guide

Everything needed to run, change and deploy quenu. For what the project is, see [README.md](README.md).

- [Setup](#setup)
- [Settings](#settings)
- [Sample data](#sample-data)
- [Project structure](#project-structure)
- [How it fits together](#how-it-fits-together)
- [API](#api)
- [Data model](#data-model)
- [Frontend notes](#frontend-notes)
- [Checks and testing](#checks-and-testing)
- [Deployment](#deployment)
- [Known issues](#known-issues)

---

## Setup

### Requirements

- [Node.js](https://nodejs.org) 20 or newer
- [MongoDB Community Server](https://www.mongodb.com/try/download/community), running locally on the default port 27017

### Server

```bash
cd server
npm install
```

Create `server/.env` (see [Settings](#settings)):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quenu
ADMIN_PASSWORD=choose-a-long-password
```

```bash
npm run dev
```

The API runs on http://localhost:5000, and http://localhost:5000/api/health should show `{"ok":true}`. `nodemon` restarts the server whenever a file changes.

### Client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Vite passes `/api` and `/uploads` to the server on port 5000 (see `client/vite.config.js`), so everything appears to come from one address.

| Page | What it is |
|---|---|
| `/home` | Introduction, pricing, FAQ, the join form, and the list of restaurants, cafés and markets |
| `/<slug>` | A business's menu, for example `/zaytouna-kitchen` |
| `/<slug>/owner` | Where a business's owner edits their own menu |
| `/admin` | Admin panel (password) |

---

## Settings

### `server/.env`

| Name | Required | What it is |
|---|---|---|
| `PORT` | yes | Port the server listens on, for example `5000` |
| `MONGO_URI` | yes | MongoDB connection string, for example `mongodb://127.0.0.1:27017/quenu` |
| `ADMIN_PASSWORD` | yes | The admin panel password. Use a long one: it is the only thing protecting the admin API. |
| `TRUST_PROXY` | no | Set to `1` **only** when the server runs behind a proxy (nginx, Cloudflare, Render, Railway…). See below. |

**About `TRUST_PROXY`:** the rate limits count requests per visitor IP address. Behind a proxy, every request seems to come from the proxy, so the whole site would share one limit. `TRUST_PROXY=1` makes Express read the real address from the proxy's `X-Forwarded-For` header. The number is how many proxies sit in front of the server, which is usually 1. Leave it unset when there's no proxy, or visitors could fake their address with that header and get around the limits.

### `client/.env`

The client reads only variables that start with `VITE_`. Restart `npm run dev` after changing them.

| Name | What it is |
|---|---|
| `VITE_SITE_URL` | The public address, for example `https://qu-enu.com`. It goes into QR codes and contracts. If it's empty, the current address is used, which is `localhost` while developing. |
| `VITE_SETUP_PRICE` | One-time setup and QR price (JOD) |
| `VITE_SMALL_SERVICE`, `VITE_SMALL_ANNUAL` | Package 1 (up to 100 items): the optional photography and price compilation fee, and the annual subscription |
| `VITE_MEDIUM_SERVICE`, `VITE_MEDIUM_ANNUAL` | Package 2 (up to 500 items) |
| `VITE_LARGE_SERVICE`, `VITE_LARGE_ANNUAL` | Package 3 (no limit) |

Current prices:

| | Package 1 (≤ 100 items) | Package 2 (≤ 500) | Package 3 (no limit) |
|---|---|---|---|
| Menu setup fee and QR code (once) | 80 JOD | 80 JOD | 80 JOD |
| Photography and price compilation (once, optional) | 20 JOD | 35 JOD | 50 JOD |
| Annual subscription (each year) | 50 JOD | 70 JOD | 100 JOD |

The item limits (100 and 500) are in two places, and both must match:
- `packages` in `client/src/prices.js`
- `MAX_ITEMS` in `server/constants.js`

### Other settings in code

| What | Where |
|---|---|
| Currency | `CURRENCY` in `client/src/config.js` |
| Site text (Arabic and English) | `client/src/translations.js` |
| Contract terms (Arabic and English) | `contractTerms()` in `client/src/components/admin/Contract.jsx` |
| Brand colours | top of `client/src/index.css` |
| Reserved slugs | `RESERVED_SLUGS` in `server/utils/business.js` |
| Rate limits | `loginLimiter` and `joinFormLimiter` in `server/index.js` |

---

## Sample data

`scripts/fake-data.js` **empties the database** (every business and join request, real ones too), then fills it with 12 sample menus and 3 join requests. One menu is already expired and one ends in 8 days. Most have a made-up Instagram username ending in `.demo`, and packages, the optional fee and the menu designs vary. Use it on a local database only.

```bash
node scripts/fake-data.js
```

Both `scripts/fake-data.js` and its logos (`client/public/samples/`) are in `.gitignore`. They exist only on the machine where they were made, so a fresh clone starts with an empty database. Create menus from `/admin` instead.

---

## Project structure

```
server/
  index.js                 app setup: security headers, gzip, rate limits, routes,
                           the built site, error handler, daily upload cleanup
  constants.js             business types, package limits, design choices, sizes (some are copied in the client)
  middleware/
    adminAuth.js           checks the x-admin-email header
    ownerAuth.js           checks the x-owner-email header against the business's owner
    upload.js              multer: images only (png/jpg/webp/gif), 2 MB, server-made names
    errorHandler.js        turns every error into { code, message } with the right status
  models/
    Business.js            a business and its menu
    Request.js             a join request from the website
  routes/
    businesses.js          public: list of businesses, one menu
    requests.js            public: send a join request
    admin.js               admin: login, upload, requests, businesses
    owner.js               owner: login, upload, read and save their own menu
  utils/
    httpError.js           HttpError(status, code, message), thrown by routes
    menu.js                parseMenu(), the images a menu uses, deleting unused ones
    business.js            parseBusiness(): checks the admin's business form
    sameEmail.js           email check in constant time
    cleanupUploads.js      deletes uploaded files no menu uses (older than a day)
  test/                    node --test unit tests
  uploads/                 uploaded images (not in git)

client/
  index.html
  vite.config.js           dev proxy for /api and /uploads
  public/logo/             quenu logos and icons
  src/
    main.jsx, App.jsx      providers and routes
    config.js              site address, domain, Instagram, business types
    format.js              prices, dates, names in two languages, phone numbers
    assets.js              logo paths
    publicApi.js           fetchBusinesses(), fetchBusiness(slug)
    apiClient.js           createApiClient(): the email-protected API (admin and owner)
    adminApi.js, ownerApi.js  the two clients made with it
    hooks.js               useBusiness, useEscapeKey, useDocumentTitle
    i18n.jsx               language context (ar/en, rtl/ltr)
    translations.js        all site text in Arabic and English
    theme.jsx              light/dark context
    menuDesign.js          the choices for a menu's design, defaults, ready-made looks, fonts
    menuTheme.js           the picked colours → all menu colours, with contrast checks
    prices.js              packages and bill lines from client/.env
    pages/                 Home, BusinessMenu, Admin, Owner
    components/            sidebar, home sections, join form, switches, 404 page
    components/menu/       the public menu: header, tabs and search, items, item window
    components/admin/      business form (one component per section), menu editors,
                           QR card, bill, contract, printing
    test/                  Vitest unit tests

scripts/
  fake-data.js             sample menus (local only, see above)
```

---

## How it fits together

```
 phone / browser
       │
       ▼
 Express server (server/index.js)
   ├─ /api/businesses      public menus      ─┐
   ├─ /api/requests        join form         ─┼─► MongoDB
   ├─ /api/admin/*         admin (password)  ─┘
   ├─ /uploads/*           images from server/uploads
   └─ everything else      the built React site (client/dist)
```

- **In development**, Vite serves the React app on port 5173 and passes `/api` and `/uploads` to Express on port 5000.
- **In production**, Express also serves `client/dist`. Any address that isn't `/api` or `/uploads` gets `index.html`, and React Router shows the right page. The site and the API share one origin, so CORS isn't needed or enabled.
- **Admin authentication:** the admin password is sent in the `x-admin-password` header on every admin request. The client keeps it in `sessionStorage`, so closing the tab forgets it. A `401` reply clears it and shows the login screen again.
- **Expiry:** each business has `expiresAt`, the end date of its contract. Public routes hide expired menus: the list leaves them out, and the menu route answers `410`. The admin still sees them.
- **Images:** the client makes big photos smaller (`shrinkImage.js`), uploads each image first (`POST /api/admin/upload`) and saves the returned path in the business. When a menu is edited or deleted, images it no longer uses are deleted, unless another menu still uses them. Once a day, `cleanupUploads` deletes uploaded files that no menu uses, such as photos from a form that was cancelled. It only touches files older than a day.

---

## API

All bodies are JSON. Errors are JSON in the form `{ "code": "SLUG_TAKEN", "message": "..." }`. The client decides what to show from `code`, never from the message text, so messages can change freely. Codes include `NOT_FOUND`, `UNAUTHORIZED`, `EXPIRED`, `INVALID_JSON`, `TOO_LARGE`, `VALIDATION`, `REQUIRED_FIELDS`, `INVALID_SLUG`, `SLUG_RESERVED`, `SLUG_TAKEN`, `INVALID_PACKAGE`, `INVALID_MENU`, `MIXED_MENU`, `INVALID_PRICE`, `TOO_MANY_ITEMS`, `NO_FILE`, `RATE_LIMITED` and `SERVER_ERROR`.

### Public

| Method and path | Description | Answers |
|---|---|---|
| `GET /api/health` | Health check | `200 {"ok":true}` |
| `GET /api/businesses?type=restaurant\|cafe\|market` | Active businesses (`name slug type logo expiresAt`), oldest first | `200 [...]` |
| `GET /api/businesses/:slug` | One menu, without owner, billing and contract | `200`, `404` not found, `410` expired |
| `POST /api/requests` | Join request: `businessName`, `ownerName`, `phone`, `email`, `type` (`restaurant`/`cafe`/`market`), optional `message` (≤ 1000 characters) | `201`, `400`, `429` (more than 5 per hour per IP) |

### Admin

Every request needs the header `x-admin-password: <ADMIN_PASSWORD>`. After 10 wrong passwords from one IP in 15 minutes, all admin requests from that IP get `429` until the 15 minutes are up. Successful requests and form errors aren't counted.

| Method and path | Description |
|---|---|
| `POST /api/admin/login` | Checks the password: `200` or `401` |
| `POST /api/admin/upload` | multipart field `image`, a png/jpg/webp/gif of at most 2 MB. Answers `{ path: "/uploads/..." }`, `400` for a wrong file type, `413` if too large. |
| `GET /api/admin/requests?page=1&limit=20` | Join requests, newest first, at most 100 per page. Answers `{ items, total, page, pages }`. |
| `PATCH /api/admin/requests/:id` | Change a request's status: `{ "status": "done" }` (or `"new"`). Other fields are not accepted. |
| `DELETE /api/admin/requests/:id` | Delete a request |
| `GET /api/admin/businesses` | All businesses with every field, newest first |
| `POST /api/admin/businesses` | Create a business: `201`, `400` invalid, `409` slug taken |
| `PUT /api/admin/businesses/:id` | Replace a business: `200`, `400`, `404`, `409` |
| `DELETE /api/admin/businesses/:id` | Delete a business and its unused images |

The server checks a business before saving it:
- **Slug:** 2 to 50 characters (lowercase letters, numbers and dashes), not reserved.
- **Package:** one of `small`, `medium` or `large`, and the menu can't have more items than the package allows.
- **Items:** a menu has either categories or a plain item list, never both. Prices must be numbers of 0 or more.

---

## Data model

### Business (`server/models/Business.js`)

| Field | Type | Notes |
|---|---|---|
| `name` | `{ ar, en }` | At least one of the two is required |
| `slug` | String | Unique, lowercase; the menu's address |
| `type` | `restaurant` \| `cafe` \| `market` | |
| `logo` | String | Upload path |
| `theme` | String | `#RRGGBB`, default `#0F5C45` |
| `design` | Object | How the menu looks, see below |
| `instagram` | String | Optional: the username only, without `@` or a link |
| `owner` | `{ name, phone, email }` | Never sent by public routes |
| `categories` | `[{ name: {ar,en}, items: [Item] }]` | Either categories… |
| `items` | `[Item]` | …or a plain list, never both |
| `billing.package` | `small` \| `medium` \| `large` | |
| `billing.photosAndPrices` | Boolean | Default `true`; `false` leaves the photography and price compilation fee off the bill |
| `contract` | `{ startDate, endDate, years }` | `endDate` = start + years, worked out by the client |
| `expiresAt` | Date | The menu goes offline after this date |

**Item:** `name {ar,en}` (at least one), `price` (Number), optional `description` and `image`.

**Design:** every field has a default, so businesses saved without one still work. The allowed values are in `server/constants.js` and `client/src/menuDesign.js`; a client test checks that they match.

| Field | Values (the first is the default) |
|---|---|
| `layout` | `list`, `grid`, `large`, `classic` |
| `font` | `Readex Pro`, `Cairo`, `Tajawal`, `Almarai`, `El Messiri`, `Changa` |
| `accent` | Empty (same as `theme`) or `#RRGGBB`: prices and links |
| `background` | Empty (made from `theme`) or `#RRGGBB` |
| `header` | `solid`, `cover`, `simple` |
| `cover` | Empty or an upload path. A `cover` header without a photo shows as `solid`. |
| `logoShape` | `rounded`, `circle`, `none` |
| `logoSize` | `medium`, `small`, `large` |
| `corners` | `round`, `square` |

### Request (`server/models/Request.js`)

`businessName`, `ownerName`, `phone`, `email`, `type`, optional `message`, and `status` (`new` \| `done`, default `new`). Visitors can't set `status`.

---

## Frontend notes

- **Language:** `useLanguage()` gives `{ lang, setLang, t }`. `t('key', { values })` reads from `translations.js`, so every new text needs an Arabic and an English entry. The language is saved in `localStorage` and sets `<html lang dir>`.
- **Names in two languages:** use `localName(name, lang)` from `format.js`. It falls back to the other language when one is missing.
- **Light/dark:** `useTheme()` gives `{ theme, setTheme }`. It follows the device until the switch is used, and then remembers the choice. The colours are CSS variables in `index.css` under `[data-theme="dark"]`.
- **Menu page:** `MenuView` in `components/menu/` draws a business's menu in its own design. The public page and the live preview in the admin form both use it, so they always match. The layouts are only CSS (`Menu.css`), and the laptop layout starts when the menu itself is 800px wide (a container query), so it also works inside the preview.
- **Menu colours:** `menuColors({ theme, accent, background }, dark)` in `menuTheme.js` makes every colour a menu needs. Text always has a contrast of at least 4.5 : 1.
- **Preview only:** `LanguageOverride` and `ThemeOverride` change the language or mode for one part of the page, without changing the site's.
- **Adding a design choice:** add it to both lists, to `translations.js` and to `Menu.css`.
- **Prices:** `billLines(business)` in `prices.js` is the single source for bill and contract amounts.
- **Admin and owner calls:** use `adminApi.request(path, { method, body })` and `adminApi.uploadImage(file)`, or the same on `ownerApi(slug)`. They add the email header, throw an `Error` with `.status` and `.code` when a request fails, and log out on `401`.
- **Printing:** `PrintDocument` renders the bill or contract twice: once as a preview in a modal, and once in `<body>` for printing. `Print.css` hides everything else when printing.
- **Style:** keep the code simple and the comments in plain language. Prefer a small function over a new library.

---

## Checks and testing

```bash
cd client
npm run lint      # oxlint
npm test          # Vitest unit tests (src/test)
npm run build     # production build into client/dist

cd server
npm run lint      # oxlint
npm test          # node --test unit tests (test/)
```

The unit tests cover the logic without a database or a browser: menu and business checks, the error handler, the email check, prices and bills, colours, menu designs, search, form values and the API client. Before a release, also check by hand:

1. **Join form:** send a request from `/home`, then find it in `/admin` and mark it done.
2. **Create a menu:** with a logo, categories, items with photos, a design and a package. Open `/<slug>` in Arabic and English, in light and dark mode, on a phone and a laptop: it should match the preview.
3. **Package limit:** you shouldn't be able to save more items than the package allows.
4. **Printing:** download a QR card, and print a bill and a contract in both languages.
5. **Edit and delete:** edit a menu and remove a photo, then delete a menu. Its images should go, unless another menu uses them.
6. **Not found and expired:** a wrong slug shows the "lost plate" page, and an expired menu shows the expired message.

**Load testing:** use [autocannon](https://github.com/mcollina/autocannon) against a separate server started with its own database, for example `MONGO_URI=mongodb://127.0.0.1:27017/quenu_loadtest PORT=5055`.

> ⚠️ Run that server from a **copy** of the `server/` folder. It deletes unused uploads when it starts, and with an empty test database it would treat every image in the real `server/uploads` as unused.

---

## Deployment

1. Build the client:
   ```bash
   cd client && npm install && npm run build
   ```
2. Install the server and start it. Express serves `client/dist` automatically.
   ```bash
   cd server && npm install --omit=dev && node index.js
   ```
   Use a process manager (pm2, systemd or the host's own) so it restarts after a crash or reboot.
3. In `server/.env`:
   - Set a long `ADMIN_PASSWORD`.
   - Point `MONGO_URI` at the production database.
   - Add `TRUST_PROXY=1` if the server is behind a proxy.
4. In `client/.env`, set `VITE_SITE_URL=https://qu-enu.com` **before** building. QR codes and contracts use it.
5. **HTTPS:** serve the site over HTTPS through the proxy or host. The admin password travels in a header, so it must never go over plain HTTP.
6. **Keep these between deploys, and back them up:**
   - `server/uploads/`
   - the MongoDB database

---

## Known issues

- **Large menus are slow to send.** The public routes return full Mongoose documents. Adding `.lean()` to the queries in `server/routes/businesses.js` made them 2–4× faster in testing. An index on `expiresAt` would help the business list.
- **The admin's "new" request count is only partly known.** The requests tab counts new and done requests only among those loaded so far, shown with a `+`. Exact counts need the server to return them (for example `counts: { new, done }` in `GET /api/admin/requests`).
- **One shared admin password.** There are no separate admin accounts, and no way to log in once and stay signed in.
