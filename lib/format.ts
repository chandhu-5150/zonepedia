export const REGION: Record<string, string> = { IN: "India", KR: "South Korea", JP: "Japan" };

/** ₹1 crore, ₹37.2 lakh; a dash when the amount wasn't published. */
export function inr(n: number | null | undefined): string {
  if (n == null) return "—";
  return n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} crore` : `₹${+(n / 1e5).toFixed(2)} lakh`;
}

export function ord(n: number): string {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
