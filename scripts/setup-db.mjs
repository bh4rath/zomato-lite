import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Add it to .env.local first.");
}

const sql = neon(process.env.DATABASE_URL);

function statementsFrom(file) {
  return fs
    .readFileSync(path.join(process.cwd(), file), "utf8")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

for (const statement of statementsFrom("db/schema.sql")) {
  await sql.query(statement);
}

for (const statement of statementsFrom("db/seed.sql")) {
  await sql.query(statement);
}

const restaurants = await sql`
  SELECT id, name, cuisine, area
  FROM restaurants
  ORDER BY id
`;

const reviews = await sql`
  SELECT id, restaurant_id, rating, comment, created_at
  FROM reviews
  ORDER BY created_at ASC, id ASC
`;

console.log("Restaurants:");
console.table(restaurants);
console.log("Reviews:");
console.table(reviews);
