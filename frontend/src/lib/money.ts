const formatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
});

export const formatTRY = (cents: number) => formatter.format(cents / 100);

export const centsToInput = (cents: number) =>
  String(cents / 100).replace(".", ",");

export function parseTryToCents(input: string): number | null {
  const value = Number(input.trim().replace(",", "."));
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}
