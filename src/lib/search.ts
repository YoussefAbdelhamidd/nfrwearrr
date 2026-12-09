const SUGGESTIONS: Record<string, string> = {
  hodie: "hoodie",
  hodi: "hoodie",
  hoodi: "hoodie",
  swetpants: "sweatpants",
  sweatpant: "sweatpants",
  tee: "tees",
  tshirt: "tees",
  "t-shirt": "tees",
};

export function didYouMean(query: string): string | null {
  const key = query.trim().toLowerCase();
  if (!key) return null;
  if (SUGGESTIONS[key]) return SUGGESTIONS[key];
  // light fuzzy: if off by one from a known word
  for (const [typo, fix] of Object.entries(SUGGESTIONS)) {
    if (levenshtein(key, typo) <= 1 || levenshtein(key, fix) === 1) return fix;
  }
  return null;
}

function levenshtein(a: string, b: string) {
  const m = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + cost);
    }
  }
  return m[a.length][b.length];
}

export const POPULAR_SEARCHES = [
  "Hoodies",
  "Sweatpants",
  "Shadow Combat",
  "Black",
  "Oversized",
] as const;
