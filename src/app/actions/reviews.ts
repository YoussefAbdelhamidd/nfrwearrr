"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";

export type ReviewDto = {
  id: string;
  name: string;
  rating: number;
  title: string;
  body: string;
  size: string;
  fit: string;
  verified: boolean;
  photos?: string[];
};

export type ReviewsPayload = {
  average: number;
  count: number;
  distribution: { stars: number; pct: number }[];
  reviews: ReviewDto[];
};

export async function getProductReviews(slug: string): Promise<ReviewsPayload> {
  if (UI_ONLY) {
    return { average: 0, count: 0, distribution: [], reviews: [] };
  }

  try {
    const { data } = await apiRequest<{ data?: ReviewsPayload }>(
      catalogBase(),
      `/products/${encodeURIComponent(slug)}/reviews`,
    );
    return (
      data.data ?? {
        average: 0,
        count: 0,
        distribution: [],
        reviews: [],
      }
    );
  } catch {
    return { average: 0, count: 0, distribution: [], reviews: [] };
  }
}

export async function submitProductReview(
  slug: string,
  input: {
    author_name: string;
    rating: number;
    title: string;
    body: string;
    size?: string;
    fit?: string;
  },
): Promise<{ ok: true; review: ReviewDto } | { ok: false; message: string }> {
  if (UI_ONLY) {
    return {
      ok: true,
      review: {
        id: `ui-${Date.now()}`,
        name: input.author_name,
        rating: input.rating,
        title: input.title,
        body: input.body,
        size: input.size ?? "",
        fit: input.fit ?? "",
        verified: false,
      },
    };
  }

  try {
    const token = await readToken();
    const { data } = await apiRequest<{ data: ReviewDto }>(
      catalogBase(),
      `/products/${encodeURIComponent(slug)}/reviews`,
      { method: "POST", body: input, token },
    );
    return { ok: true, review: data.data };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not submit review.",
    };
  }
}
