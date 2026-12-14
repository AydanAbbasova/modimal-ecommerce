# Modimal E-commerce

## Project Overview

Modimal is a responsive clothing storefront built from the Modimal Figma community design. The React client uses the educational REST backend provided by the instructor, [Eljan Badalov](https://github.com/EljanBadalov/Modimal).

## Project Objectives

Translate desktop and mobile layouts into reusable React components, browse a real product catalog, and demonstrate a shopping flow without placing live orders.

## Main Features

- Explore collections, Plus Size, Modiweek looks and search results.
- Combine URL-based filters, sort by price and load more products.
- Inspect galleries, colors, sizes and availability. Save favorites and manage bag quantities.
- Navigate account screens and preview checkout. Read sustainability information and FAQs.

## Technologies Used

React 19, Vite, JavaScript, React Router DOM, Redux Toolkit, React Redux, Axios and CSS. The supplied API uses Node.js, Express and MongoDB.

## Project Architecture

The router composes pages inside a shared layout. Feature components call services in `src/api`. Redux manages shared account, wishlist and bag state. Catalog filters live in the URL. The browser talks to the API, which owns database access.

## Folder Structure

```text
backend/                  Instructor API, documentation and product assets
frontend/
  public/                 Icons and logos
  src/
    api/                  HTTP client and service functions
    components/ layout/   Shared UI and navigation
    data/ styles/         Image URLs and design rules
    home/ shop/ product/  Catalog screens
    auth/ cart/ checkout/ wishlist/
    modiweek/ sustainability/ support/
    store/                Redux state
    router.jsx            Routes
  tests/                  Node regression tests
```

## Installation and Setup

Use Git, npm and **Node.js 24.24.0** for the tested setup. The backend declares `^22.22.2 || ^24.15.0 || >=26.0.0`. Use an authorized MongoDB database with the instructor's catalog. Dependencies and local runtimes are excluded from Git.

```sh
git clone https://github.com/AydanAbbasova/modimal-ecommerce.git
cd modimal-ecommerce
node -v
npm ci --prefix backend
npm ci --prefix frontend
```

## Environment Variables

On a fresh clone, copy [backend/.env.example](backend/.env.example) to `backend/.env`. Keep any existing configuration. Obtain the database settings privately from the instructor. No seed or reset is required for the populated database.

| Variable | Purpose |
| --- | --- |
| MONGO_URI | Authorized MongoDB connection, backend only |
| JWT_SECRET | Private signing secret of at least 32 characters |
| JWT_EXPIRES_IN | Token lifetime, e.g. 7d |
| PORT | API port, default 5000 |
| CLIENT_URL | Browser origin, http://localhost:5173 |
| VITE_API_URL | Optional public client setting, http://localhost:5000/api |

The default API URL works without a frontend environment file. To override it, copy [frontend/.env.example](frontend/.env.example) to `frontend/.env` and restart Vite. Every VITE_ value is public. Never put credentials there or commit local environment files.

## Running Backend

From the repository root in terminal 1, run

```sh
cd backend
npm start
```

Check [health](http://localhost:5000/api/health) and [database readiness](http://localhost:5000/api/ready). If readiness returns 503, verify database access and network availability before retrying.

## Running Frontend

From the repository root in terminal 2, run

```sh
cd frontend
npm run dev
```

Open [the storefront](http://localhost:5173). Vite requires port 5173 to be available.

## API Documentation

See the [student guide](backend/STUDENT_API_GUIDE_AZ.md) and [local Swagger UI](http://localhost:5000/api/docs/). Read-only examples include [products](http://localhost:5000/api/products) and [filters](http://localhost:5000/api/products/filters).

## Static and Dynamic Images

Static editorial images use HTTPS Cloudinary URLs in [images.js](frontend/src/data/images.js). The API returns product image paths, which the client resolves against the API URL. Keep the instructor's backend image assets available. Logos and SVG icons remain local pending confirmation of the URL requirement for vectors.

## Responsive Design

CSS layouts adapt across desktop, tablet and mobile. The hero image has high priority. Below-the-fold photos use native lazy loading. Checkout and sustainability screens load on demand. Review widths are 1440, 1280, 1024, 768, 390, 360 and 320 px. Seven reference exports were available for pixel comparisons. Remaining layouts rely on Figma layer data. Live product text and font availability affect wrapping.

## Testing

With the API running, open a third terminal at the repository root.

```sh
cd frontend
npm test
npm run build
```

Tests cover filters, sorting, navigation, catalog consistency, variants, stock limits, cart quantities and wishlist state. The integration test expects the populated teaching catalog. The build emits `frontend/dist`.

### Optional browser regression

Keep both servers running on their default ports and install Google Chrome. The optional suite uses Playwright Core 1.66.0 outside the application. In PowerShell, from `frontend`, use the following commands. Skip the install line if that version is already available in the test folder.

```powershell
$tools = Join-Path $env:TEMP 'modimal-browser-check'
npm.cmd install --prefix "$tools" --no-save --ignore-scripts playwright-core@1.66.0
$env:NODE_PATH = Join-Path $tools 'node_modules'
npm.cmd run test:browser
```

Use an authorized development catalog with at least one in-stock product that has sizes and two units available. The test uses the Vite development server, reads real catalog data and intercepts login and checkout in an isolated browser. It covers API loading and retry, seven navigation widths, keyboard dismissal, missing routes, wishlist and bag persistence, quantity changes, required fields, price totals, duplicate submission, conflict recovery and cart clearing. The application keeps checkout submission locked.

## Known Limitations

- Shipping and billing addresses are editable during checkout. They stay in component memory and are never included in API requests. Shipping rates, order submission and payment remain unavailable. Authentication and checkout regression tests used isolated mocks.
- Social login, email verification, contact delivery and newsletter subscription are unavailable in this client. Contact fields support local validation.
- Fabric filtering and bundle actions depend on available API data. Tees, Fall Collection, Privacy, Terms, Copyright, Returns, Club, Careers and Visit Us show availability notices. The Welcome button has no confirmed prototype destination. Modiweek supports choosing individual products from a day, with no automatic bundle selection.
- Short service interruptions can cause HTTP 503. Local favorites and bag state are browser-specific.

## Author

Frontend and project integration by [Aydan Abbasova](https://github.com/AydanAbbasova).
