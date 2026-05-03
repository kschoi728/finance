"use client";

import { reprtLabel, REPRT_OPTIONS } from "@/lib/financial";

type Props = {
  bsnsYear: string;
  reprtCode: string;
  fsDiv: "CFS" | "OFS";
  onChange: (next: {
    bsnsYear: string;
    reprtCode: string;
    fsDiv: "CFS" | "OFS";
  }) => void;
};

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 2015 + 2 }, (_, i) =>
  String(currentYear + 1 - i),
).filter((y) => Number(y) >= 2015);

export function FinancialFilters({ bsnsYear, reprtCode, fsDiv, onChange }: Props) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        2. 기간·보고서·재무제표 구분
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            사업연도
          </span>
          <select
            value={bsnsYear}
            onChange={(e) =>
              onChange({ bsnsYear: e.target.value, reprtCode, fsDiv })
            }
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            보고서
          </span>
          <select
            value={reprtCode}
            onChange={(e) =>
              onChange({ bsnsYear, reprtCode: e.target.value, fsDiv })
            }
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {REPRT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            재무제표
          </span>
          <div className="flex gap-2">
            {(
              [
                { v: "CFS" as const, l: "연결(CFS)" },
                { v: "OFS" as const, l: "개별(OFS)" },
              ] as const
            ).map(({ v, l }) => (
              <button
                key={v}
                type="button"
                onClick={() => onChange({ bsnsYear, reprtCode, fsDiv: v })}
                className={`flex-1 rounded-xl border px-3 py-2.5 transition ${
                  fsDiv === v
                    ? "border-emerald-600 bg-emerald-50 font-medium text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100"
                    : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-zinc-500">
        선택한 보고서: {reprtLabel(reprtCode)} · 데이터는 Open DART 「단일회사
        주요계정」에서 가져옵니다.
      </p>
    </section>
  );
}

