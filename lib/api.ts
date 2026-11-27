import { headers } from "next/headers";
import type { RestaurantResponse } from "./types";

export async function getBaseUrl() {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");

  if (!host) {
    return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  }

  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.")
      ? "http"
      : "https");

  return `${protocol}://${host}`;
}

export async function fetchRestaurant(
  restaurantId: string,
): Promise<RestaurantResponse | null> {
  const response = await fetch(
    `${await getBaseUrl()}/api/restaurants/${restaurantId}`,
    { cache: "no-store" },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Could not load restaurant (${response.status}).`);
  }

  return (await response.json()) as RestaurantResponse;
}
