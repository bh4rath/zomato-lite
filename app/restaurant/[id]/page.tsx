import Link from "next/link";
import { notFound } from "next/navigation";
import { Stars } from "@/components/Stars";
import { fetchRestaurant } from "@/lib/api";
import type { Review } from "@/lib/types";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function ReviewMeta({ review }: { review: Review }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Stars rating={review.rating} />
      <time
        dateTime={review.createdAt}
        className="text-xs text-muted"
      >
        {formatDate(review.createdAt)}
      </time>
    </div>
  );
}

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const restaurant = await fetchRestaurant(id);

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-5 py-12 sm:py-16">
      <header className="border-b border-line pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">
          Restaurant
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {restaurant.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {restaurant.cuisine} · {restaurant.area}
        </p>
      </header>

      <section className="py-10">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">
          Average rating
        </p>

        {restaurant.averageRating === null ? (
          <div className="mt-4">
            <p className="text-4xl font-semibold tracking-tight">
              No ratings yet
            </p>
            <p className="mt-2 text-sm text-muted">0 reviews</p>
          </div>
        ) : (
          <div className="mt-3 flex items-end gap-4">
            <p className="text-[5.5rem] font-semibold leading-[0.8] tracking-[-0.08em]">
              {restaurant.averageRating}
            </p>
            <div className="pb-1">
              <p className="text-sm font-medium">out of 5</p>
              <p className="mt-1 text-sm text-muted">
                {restaurant.totalReviews}{" "}
                {restaurant.totalReviews === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        )}
      </section>

      {restaurant.latestReview ? (
        <section>
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted">
            Latest review
          </h2>
          <article className="mt-3 rounded-2xl border border-line border-l-2 border-l-accent bg-card p-5">
            <ReviewMeta review={restaurant.latestReview} />
            <p className="mt-4 text-[15px] leading-7">
              {restaurant.latestReview.comment}
            </p>
          </article>
        </section>
      ) : (
        <section className="rounded-2xl border border-line bg-card p-6">
          <p className="text-base font-medium">No reviews yet.</p>
          <p className="mt-1 text-sm leading-6 text-muted">
            Be the first to tell people what you thought.
          </p>
        </section>
      )}

      {restaurant.reviews.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xs uppercase tracking-[0.18em] text-muted">
            Earlier reviews
          </h2>
          <div className="mt-2 divide-y divide-line border-t border-line">
            {restaurant.reviews.map((review) => (
              <article key={review.id} className="py-5">
                <ReviewMeta review={review} />
                <p className="mt-3 text-[15px] leading-7">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-12 border-t border-line pt-8">
        <Link
          href={`/review/${id}`}
          className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
