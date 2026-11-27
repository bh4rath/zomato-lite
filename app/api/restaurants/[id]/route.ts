import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { Review } from "@/lib/types";

export const dynamic = "force-dynamic";

type RestaurantRow = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
};

type SummaryRow = {
  average_rating: string | number | null;
  total_reviews: string | number;
};

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
};

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  try {
    const sql = getDb();

    const restaurants = (await sql`
      SELECT id, name, cuisine, area
      FROM restaurants
      WHERE id = ${restaurantId}
    `) as RestaurantRow[];

    if (restaurants.length === 0) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 },
      );
    }

    const restaurant = restaurants[0];

    const summaries = (await sql`
      SELECT
        ROUND(AVG(rating)::numeric, 1) AS average_rating,
        COUNT(*)::int AS total_reviews
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `) as SummaryRow[];

    const summary = summaries[0];

    const reviewRows = (await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
    `) as ReviewRow[];

    const latestReview = reviewRows[0] ? mapReview(reviewRows[0]) : null;
    const reviews = reviewRows.slice(1).map(mapReview);

    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating:
        summary.average_rating === null
          ? null
          : Number(summary.average_rating),
      totalReviews: Number(summary.total_reviews),
      latestReview,
      reviews,
    });
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load restaurant." },
      { status: 500 },
    );
  }
}
