# E-Pharmacy Client

Responsive Next.js frontend for the E-Pharmacy learning project. The interface
is based on the supplied Figma direction and connects to the Express.js / MongoDB backend (`E-Pharmacy-server`).

**Live Demo:** https://e-pharmacy-client-murex.vercel.app

## Local setup

```powershell
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

Open `http://localhost:3000`.

The default API URL is `http://localhost:3001/api`. Override it with:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Implemented routes

- `/` — landing page, promotions, products, pharmacies, reviews;
- `/medicine` — searchable and filterable product catalog;
- `/medicine/[id]` — product details and add-to-cart flow;
- `/medicine-store` — searchable pharmacy list;
- `/medicine-store/[id]` — pharmacy details;
- `/login` and `/register` — backend authentication forms;
- `/cart` — the account's cart (quantity, removal) and checkout; guests are asked to log in.

All catalog, store and home pages show live API data only, with loading
placeholders, error messages with a retry button and empty states (the free
Render instance may need up to ~50 s to wake up). Authentication, "Add to cart"
and checkout require the backend and MongoDB.

The backend only accepts browser requests from the origins listed in its
`CORS_ORIGINS` variable (`http://localhost:3000` and the Live Demo URL), so run
the dev server on port 3000.

## Quality checks

```powershell
npm.cmd run check
npm.cmd run build
```
