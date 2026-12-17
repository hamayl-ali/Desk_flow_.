# DeskFlow Frontend

The DeskFlow web application is built with Next.js 15, React 19,
TypeScript, Tailwind CSS 4, and TanStack Query.

## Requirements

- Node.js
- npm
- DeskFlow backend running and accessible

## Setup

From the repository root:

```bash
cd frontend
npm install
cp .env.example .env.local
```

Configure `.env.local` for your environment:

```env
NEXT_PUBLIC_APP_NAME=DeskFlow
NEXT_PUBLIC_APP_URL=http://localhost:3001
API_INTERNAL_URL=http://localhost:3000
```

## Development

```bash
npm run dev -- --port 3001
```

Open http://localhost:3001.

## Production build

```bash
npm run build
npm start
```

## Main application routes

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/pricing` | Pricing page |
| `/login` | User authentication |
| `/register` | Workspace registration |
| `/dashboard` | Dashboard |
| `/tickets` | Ticket listing and creation |
| `/tickets/[id]` | Ticket details |
| `/admin/users` | User administration |

Authentication requests are handled through Next.js API routes.
The backend remains responsible for authentication, authorization,
tenant isolation, and data operations.

See the root [README](../README.md) and the `docs/` directory
for the overall project documentation.
