/** Open DART 고유번호: 항상 8자리 문자열 (앞자리 0 유지) */
export function normalizeDartCorpCode(raw: unknown): string | null {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length > 8) return digits.slice(-8);
  return digits.padStart(8, "0");
}
