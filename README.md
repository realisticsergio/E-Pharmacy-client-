# 💊 E-Pharmacy Client

A modern, responsive front-end web application for an online pharmacy platform built with **Next.js** and **TypeScript**. Users can browse pharmacies, search and filter medicines by category, read customer reviews, register and authenticate securely, manage a shopping cart, and place orders online.

- **🌐 Live Demo:** [https://e-pharmacy-client-murex.vercel.app](https://e-pharmacy-client-murex.vercel.app)
- **⚙️ Backend Repository:** [E-Pharmacy-server](https://github.com/realisticsergio/E-Pharmacy-server) (Deployed on Render)

---

## ✨ Key Features

- **Home Page (`/`):** Hero section, dynamic promotional banners, nearest pharmacy branches, and verified customer testimonials.
- **Medicine Catalog (`/medicine`):** Real-time search by product name, category filtering, server-side pagination, and empty/error states with retry handling.
- **Product Details (`/medicine/[id]`):** Detailed product view with description, reviews, quantity selector, and instant "Add to cart" integration.
- **Medicine Stores (`/medicine-store` & `/medicine-store/[id]`):** Searchable directory of partner pharmacies with addresses, ratings, contact details, and operating status.
- **Authentication (`/login` & `/register`):** Form validation with `react-hook-form`, JWT-based session management, protected actions, and automatic `401` session handling.
- **Shopping Cart & Checkout (`/cart`):** Synchronized user cart with quantity updates, item removal, total price calculation, and order placement flow.
- **Responsive Design:** Pixel-accurate layout crafted from Figma across mobile (`320px` / `375px`), tablet (`768px`), and desktop (`1440px`) viewports.

---

## 🛠 Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling & UI:** CSS Modules, global CSS, responsive Retina-ready assets, custom SVG icons
- **Forms & Validation:** `react-hook-form`
- **API & State Management:** REST API client with `NEXT_PUBLIC_API_URL`, Bearer token authentication
- **Deployment & Quality:** Vercel (Frontend), Render (Node.js / Express / MongoDB Backend), ESLint, Prettier

---

## 🚀 Local Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/realisticsergio/E-Pharmacy-client-.git
   cd E-Pharmacy-client-
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   Create a `.env` file based on `.env.example`:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

   (Or point it directly to the live Render API: `https://e-pharmacy-server-mgr8.onrender.com/api`)

4. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note:** Make sure the dev server runs on port `3000`, as the backend `CORS_ORIGINS` allows requests from `http://localhost:3000` and the production Vercel domain. Also note that the free Render backend instance may take ~50 seconds to wake up on the first request.

---

## 🧪 Quality Checks

```bash
npm run lint
npm run build
```

---

## 👨‍💻 Author

**Serhiy Shambir**

- **GitHub:** [@realisticsergio](https://github.com/realisticsergio)
- **Live Application:** [e-pharmacy-client-murex.vercel.app](https://e-pharmacy-client-murex.vercel.app)
