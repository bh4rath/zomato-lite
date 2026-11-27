import Link from "next/link";
import { notFound } from "next/navigation";
import ReviewForm from "@/components/ReviewForm";
import { fetchRestaurant } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;
  const restaurant = await fetchRestaurant(restaurantId);

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-5 py-12 sm:py-16">
      <Link
        href={`/restaurant/${restaurantId}`}
        className="text-sm text-muted transition-colors hover:text-foreground"
      >
        ← Back to {restaurant.name}
      </Link>

      <header className="mt-8 border-b border-line pb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">
          Write a review
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {restaurant.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {restaurant.cuisine} · {restaurant.area}
        </p>
      </header>

      <div className="mt-8">
        <ReviewForm restaurantId={Number(restaurantId)} />
      </div>
    </main>
  );
}
