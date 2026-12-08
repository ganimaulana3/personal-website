# Gani Maulana — Personal Website

Personal portfolio website for **Gani Maulana**, built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS 4**, and **Prisma/PostgreSQL**. The site is live at <https://ganii.my.id>.

## Features

- Public portfolio pages: home, about, journey, projects, skills, links, assets, insights, contact, and privacy.
- Multilingual content with Indonesian as the default locale, plus English and Japanese (`id`, `en`, `jp`).
- Admin CMS at `/admin` for managing profile, social links, projects, skills, timeline, linktree items, assets, and account security.
- AI assistant at `/chat` powered by Google Gemini, with portfolio-aware context, topic guardrails, and a `#send` contact-draft flow.
- TikTok creator insights integration with OAuth, refresh-token flow, cached API data, and a fallback dataset.
- Upload support through Vercel Blob in production and local `public/uploads` fallback during development.
- SEO support: metadata, OpenGraph/Twitter cards, sitemap, robots, and dynamic OG images.
- Responsive mobile-first UI with dark mode, smooth scrolling, skeleton loading states, and animated components.

## Tech Stack

- **Framework:** Next.js 16 App Router, React 19, TypeScript
- **Styling:** Tailwind CSS 4, shadcn/Radix UI, Framer Motion, Embla Carousel, Lenis
- **Database:** PostgreSQL with Prisma 7
- **Auth:** JWT session cookie using `jose`, scrypt password hashing
- **AI:** Google Gemini via `@google/genai`
- **Storage:** Vercel Blob
- **Analytics:** Vercel Analytics and Speed Insights
- **Integrations:** TikTok Display API, Google AdSense

## Getting Started

### Prerequisites

- Node.js and npm
- A PostgreSQL database
- Optional: Vercel Blob token, Gemini API key, TikTok OAuth credentials

### Installation

```bash
npm install
```

Create a `.env` file in the project root with at least:

```env
DATABASE_URL="postgresql://user:password@host:5432/database"
SESSION_SECRET="your-long-random-secret"
```

Apply the database schema and generate the Prisma client:

```bash
npx prisma migrate deploy
npx prisma generate
```

Run the development server:

```bash
npm run dev
```

Open <http://localhost:3000> for the public site or <http://localhost:3000/admin> for the admin panel.

## Scripts

```bash
npm run dev       # Start development server
npm run build     # Create production build
npm start         # Start production server
npm run lint      # Run ESLint
```

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma and local scripts. |
| `SESSION_SECRET` | Yes for admin | Secret used to sign the admin JWT session cookie. |
| `BLOB_READ_WRITE_TOKEN` | Optional | Enables Vercel Blob uploads. Without it, uploads are written to `public/uploads`. |
| `GEMINI_API_KEY` | Optional | Enables the AI assistant and admin translation helper. |
| `GEMINI_MODEL` | Optional | Overrides the default chat model. |
| `GEMINI_GUARD_MODEL` | Optional | Overrides the default guard/classification model. |
| `TIKTOK_CLIENT_KEY` | Optional | TikTok OAuth client key. |
| `TIKTOK_CLIENT_SECRET` | Optional | TikTok OAuth client secret. |
| `TIKTOK_REDIRECT_URI` | Optional | TikTok OAuth callback URL. |
| `TIKTOK_REFRESH_TOKEN` | Optional | TikTok refresh token for creator insights. |
| `TIKTOK_HANDLE` | Optional | TikTok handle fallback, e.g. `@avlxedits`. |
| `CRON_SECRET` | Optional | Bearer token for `/api/tiktok/sync` when using cron revalidation. |

TikTok variables are only needed for the `/insights` page and `/api/tiktok/*` routes. Without them, the page falls back to static creator insight data.

## Admin Access

The `/admin` area is protected by a session cookie and proxy redirect. It requires a row in the `User` table with a scrypt-hashed password. Local helper scripts live in `script/`:

- `script/create-user.ts` — creates/upserts an admin user.
- `script/reset-password.ts` — interactively resets an admin password.

Edit the credentials in `create-user.ts` before using it, and avoid committing real passwords.

## Project Structure

```text
app/
  (main)/          Public portfolio pages
  admin/           Admin login and dashboard CMS
  api/             Route handlers for chat, upload, translate, TikTok
components/        UI components grouped by feature
lib/               Data access, auth, i18n, Prisma, integrations
prisma/            Prisma schema and migrations
generated/prisma/  Generated Prisma client
script/            Local admin/user utility scripts
```

## Deployment

The project is configured for Vercel deployment. Before deploying, configure the required environment variables and run database migrations:

```bash
npx prisma migrate deploy
```

Optional production integrations:

- Connect a Vercel Blob store and set `BLOB_READ_WRITE_TOKEN`.
- Configure TikTok OAuth variables and point `TIKTOK_REDIRECT_URI` to the deployed `/api/tiktok/callback` URL.
- Use Vercel Cron or another scheduler to call `/api/tiktok/sync` with `Authorization: Bearer $CRON_SECRET` if automatic insight cache refresh is needed.
