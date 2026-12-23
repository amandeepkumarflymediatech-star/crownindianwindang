# Crown Indian Cuisine Windang — Dynamic Next.js & Admin CMS

Migrated from WordPress (`https://crownindianwindang.com.au/`) to **Next.js 15 App Router**, **TypeScript**, and **Tailwind CSS v4**, featuring a responsive all-pages sidebar (mobile, tablet, and desktop) and a dynamic `/admin` CMS.

## Key Features

- **Responsive All-Pages Sidebar (`src/components/SiteShell.tsx`):**
  - **Desktop (`lg+`):** Collapsible persistent emerald & gold navigation sidebar with quick hours, contact card, and promo widget.
  - **Tablet (`md`) & Mobile (`<768px`):** Slide-out sidebar drawer + mobile bottom quick-action bar (`Home`, `Menu`, `Book`, `Order`, `Call`).
- **Dynamic CMS (`/admin/`):**
  - Sign in at `/admin/` (default local passcode: `crown@2026`, override with `ADMIN_PASSWORD` in `.env.local`).
  - Manage **Site & Sidebar**, **Pages & SEO** (titles, meta descriptions, copy, FAQs), **Menu Manager** (categories, dishes, prices, dietary badges, photo uploads), **Blog Posts** (create/edit/delete), **Offers & Gallery** (upload/toggle/delete), and **Inquiries** (table bookings, catering requests, contact messages).
  - Persists to **MySQL** (local or external WHM/cPanel Remote MySQL) with `content/cms/` JSON fallback, and uploads new media either to **WHM SFTP storage** or locally in `public/wp-content/uploads/`.

## Scripts

```bash
npm run dev     # Start development server (http://localhost:3000)
npm run build   # Production build
npm run start   # Start production server
```

## External WHM Database & SFTP Storage Setup

Copy `.env.example` to `.env.local` and configure:

### 1. External MySQL on WHM / cPanel

1. In **WHM → SQL Services → Additional MySQL Access Hosts** (or **cPanel → Remote Database Access**), allow the IP address of the server running this Next.js app (or `%` if your host uses dynamic IPs, paired with strong credentials/TLS).
2. Ensure **port `3306`** is open in your WHM firewall (e.g., ConfigServer Security & Firewall / CSF `TCP_IN`).
3. In **cPanel → MySQL Databases**, create a database (e.g. `cpaneluser_crown`) and user (e.g. `cpaneluser_cms`) with **All Privileges** on that database.
4. Set in `.env.local`:
   - `MYSQL_HOST=<your-whm-hostname-or-ip>`
   - `MYSQL_PORT=3306`
   - `MYSQL_USER=<cpaneluser_cms>`
   - `MYSQL_PASSWORD=<strong-password>`
   - `MYSQL_DATABASE=<cpaneluser_crown>`
   - Optionally `MYSQL_SSL=true` (and `MYSQL_SSL_REJECT_UNAUTHORIZED=false` if WHM uses a self-signed MySQL cert).
5. On startup or `/admin` load, the app connects directly to the pre-created database and automatically creates all `cms_*` tables and seeds initial data from `content/cms/`.

### 2. External Storage on WHM / cPanel via SFTP

1. In **WHM / cPanel**, ensure SSH/SFTP access is enabled for the cPanel account (`WHM → Account Functions → Modify an Account` → Shell Access, or `WHM → Security Center → SSH Password Authorization Tweak`).
2. Create an upload folder served publicly over HTTPS by Apache/LiteSpeed/Nginx on WHM (for example `/home/cpaneluser/public_html/uploads` mapped to `https://yourdomain.com/uploads`, or a dedicated subdomain `https://storage.yourdomain.com/uploads`).
3. Set in `.env.local`:
   - `WHM_SFTP_HOST=<your-whm-hostname-or-ip>`
   - `WHM_SFTP_PORT=22` (or your custom WHM SSH port)
   - `WHM_SFTP_USER=<cpaneluser>`
   - `WHM_SFTP_PASSWORD=<ssh-password>` (or `WHM_SFTP_PRIVATE_KEY` PEM/base64)
   - `WHM_SFTP_REMOTE_DIR=public_html/uploads` (relative to your cPanel SFTP home, or `/home/<actual-cpanel-user>/public_html/uploads`)
   - `WHM_SFTP_PUBLIC_URL=https://<your-whm-domain>/uploads`
4. Existing migrated `/wp-content/...` images stay working locally (or set `ASSET_CDN_BASE_URL` if you mirror them to WHM), while all new admin uploads go to WHM via SFTP and are listed in the Media Library.

## Environment Variables (Optional)

- `ADMIN_PASSWORD` — Admin login passcode (defaults to `crown@2026`).
- `ADMIN_SECRET` — Secret key for signing admin session cookies.
- `INQUIRY_WEBHOOK_URL` — Optional webhook URL to forward submitted bookings/inquiries.
