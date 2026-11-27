"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const RATINGS = [1, 2, 3, 4, 5];

type ErrorResponse = {
  error?: string;
};

export default function ReviewForm({
  restaurantId,
}: {
  restaurantId: number;
}) {
  const router = useRouter();
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit =
    rating !== null && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit || rating === null) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          rating,
          comment,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | ErrorResponse
          | null;
        setError(payload?.error ?? "Could not submit review.");
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <fieldset>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="mt-3 flex gap-2" aria-label="Choose a rating">
          {RATINGS.map((value) => {
            const selected = rating === value;

            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-pressed={selected}
                className={`flex h-12 w-12 items-center justify-center rounded-full border text-xl transition-colors ${
                  selected
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-card text-muted hover:border-accent hover:text-accent"
                }`}
              >
                <span aria-hidden="true">★</span>
                <span className="sr-only">
                  {value} star{value === 1 ? "" : "s"}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="comment"
          className="block text-sm font-medium"
        >
          Your review
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={6}
          placeholder="What was the food like?"
          className="mt-3 w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 text-[15px] leading-7 outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm leading-6 text-accent"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {submitting ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
