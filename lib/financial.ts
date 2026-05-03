import type { FnlttSinglRow } from "./types";
import { parseAmount } from "./amount";

export function dedupeFnlttRows(rows: FnlttSinglRow[]): FnlttSinglRow[] {
  const map = new Map<string, FnlttSinglRow>();
  for (const row of rows) {
    const key = `${row.fs_div}|${row.sj_div}|${row.account_nm}`;
    const prev = map.get(key);
    const ord = Number(row.ord);
    const prevOrd = prev ? Number(prev.ord) : Infinity;
    if (!prev || ord < prevOrd) {
      map.set(key, row);
    }
  }
  return Array.from(map.values()).sort((a, b) => Number(a.ord) - Number(b.ord));
}

export type ChartPoint = {
  account_nm: string;
  당기: number | null;
  전기: number | null;
};

export function rowsToChartPoints(rows: FnlttSinglRow[]): ChartPoint[] {
  return rows.map((r) => ({
    account_nm: r.account_nm,
    당기: parseAmount(r.thstrm_amount),
    전기: parseAmount(r.frmtrm_amount),
  }));
}

export const REPRT_OPTIONS: { value: string; label: string }[] = [
  { value: "11011", label: "사업보고서" },
  { value: "11012", label: "반기보고서" },
  { value: "11013", label: "1분기보고서" },
  { value: "11014", label: "3분기보고서" },
];

export function reprtLabel(code: string): string {
  return REPRT_OPTIONS.find((o) => o.value === code)?.label ?? code;
}
