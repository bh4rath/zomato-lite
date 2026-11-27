import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

type RequestBody = {
  restaurantId?: unknown;
  rating?: unknown;
  comment?: unknown;
};

type IdRow = {
  id: number;
};

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return badRequest("Send a valid JSON body.");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return badRequest("Send a JSON object.");
  }

  const { restaurantId, rating, comment } = body as RequestBody;

  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return badRequest("Rating must be a whole number from 1 to 5.");
  }

  if (typeof comment !== "string" || comment.trim().length === 0) {
    return badRequest("Comment cannot be empty.");
  }

  if (
    typeof restaurantId !== "number" ||
    !Number.isInteger(restaurantId) ||
    restaurantId <= 0
  ) {
    return badRequest("Restaurant id must be a positive whole number.");
  }

  try {
    const sql = getDb();

    const restaurants = (await sql`
      SELECT id
      FROM restaurants
      WHERE id = ${restaurantId}
    `) as IdRow[];

    if (restaurants.length === 0) {
      return badRequest("Restaurant does not exist.");
    }

    const inserted = (await sql`
      INSERT INTO reviews (restaurant_id, rating, comment)
      VALUES (${restaurantId}, ${rating}, ${comment.trim()})
      RETURNING id
    `) as IdRow[];

    return NextResponse.json(
      { success: true, reviewId: inserted[0].id },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return NextResponse.json(
      { error: "Could not save review." },
      { status: 500 },
    );
  }
}
