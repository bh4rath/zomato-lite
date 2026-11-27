# Zomato Lite

Live app: <https://zomato-lite-ten-beige.vercel.app>

A small review app for **Ludhiana Burrito** — Indian, Sector 32.

It has two screens and two APIs:

- `/review/1` writes a review.
- `/restaurant/1` shows the restaurant, its average rating, the latest review, and older reviews.
- `POST /api/reviews` validates and saves a review.
- `GET /api/restaurants/1` computes the average, count, latest review, and review list.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Neon Postgres
- `@neondatabase/serverless` with raw SQL
- Vercel

## Local setup

```bash
npm install
```

Create `.env.local` with your Neon connection string:

```env
DATABASE_URL=postgresql://...
```

Create the tables and seed the restaurant and three reviews:

```bash
npm run db:setup
```

Start the app:

```bash
npm run dev
```

Open <http://localhost:3000>.

## The important design rule

The `reviews` table stores facts: who rated what, when. It does **not** store an average or a latest-review column.

The API computes those answers on every request:

```sql
SELECT ROUND(AVG(rating)::numeric, 1), COUNT(*)::int
FROM reviews
WHERE restaurant_id = $1;
```

The frontend only prints the numbers it receives.
