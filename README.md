# Crown Indian Cuisine Windang — Dynamic Next.js & Admin CMS

Migrated from WordPress (`https://crownindianwindang.com.au/`) to **Next.js 15 App Router**, **TypeScript**, and **Tailwind CSS v4**, featuring a responsive all-pages sidebar (mobile, tablet, and desktop) and a dynamic `/admin` CMS.

## Key Features

- **Responsive All-Pages Sidebar (`src/components/SiteShell.tsx`):**
  - **Desktop (`lg+`):** Collapsible persistent emerald & gold navigation sidebar with quick hours, contact card, and promo widget.
  - **Tablet (`md`) & Mobile (`<768px`):** Slide-out sidebar drawer + mobile bottom quick-action bar (`Home`, `Menu`, `Book`, `Order`, `Call`).
- **Dynamic CMS (`/admin/`):**
  - Sign in at `/admin/` (default local passcode: `crown@2026`, override with `ADMIN_PASSWORD` in `.env.local`).
  - Manage **Site & Sidebar**, **Pages & SEO** (titles, meta descriptions, copy, FAQs), **Menu Manager** (categories, dishes, prices, dietary badges, photo uploads), **Blog Posts** (create/edit/delete), **Offers & Gallery** (upload/toggle/delete), and **Inquiries** (table bookings, catering requests, contact messages).
  - Live data is stored in `content/cms/` (`site.json`, `pages.json`, `menu.json`, `posts.json`, `media.json`, `inquiries.json`), auto-seeded from the extracted WordPress dataset.

## Scripts

```bash
npm run dev     # Start development server (http://localhost:3000)
npm run build   # Production build
npm run start   # Start production server
```

## Environment Variables (Optional)

- `ADMIN_PASSWORD` — Admin login passcode (defaults to `crown@2026`).
- `ADMIN_SECRET` — Secret key for signing admin session cookies.
- `INQUIRY_WEBHOOK_URL` — Optional webhook URL to forward submitted bookings/inquiries.
