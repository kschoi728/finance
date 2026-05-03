"use client";

import { useCallback, useEffect, useState } from "react";
import type { CorpIndexRow } from "@/lib/types";

type Props = {
  onSelect: (corp: CorpIndexRow | null) => void;
  selected: CorpIndexRow | null;
};

export function CompanySearch({ onSelect, selected }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<CorpIndexRow[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (query: string) => {
    const t = query.trim();
    if (t.length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(t)}`,
      );
      const data = (await res.json()) as { results?: CorpIndexRow[]; error?: string };
      if (!res.ok) {
        setResults([]);
        return;
      }
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      void search(q);
    }, 280);
    return () => clearTimeout(id);
  }, [q, search]);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        1. 회사 검색
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        회사명, 종목코드, 또는 고유번호 일부로 검색하세요. (Open DART 고유번호
        XML 기준)
      </p>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="예: 삼성전자, 005930"
        className="mt-4 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none ring-emerald-500/30 placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
      {loading && (
        <p className="mt-2 text-sm text-zinc-500">검색 중…</p>
      )}
      {selected && (
        <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm dark:bg-emerald-950/40">
          <span className="font-medium text-emerald-900 dark:text-emerald-100">
            선택됨: {selected.corp_name}
          </span>
          <span className="ml-2 text-emerald-800/80 dark:text-emerald-200/80">
            고유번호 {selected.corp_code}
            {selected.stock_code
              ? ` · 종목 ${selected.stock_code}`
              : ""}
          </span>
        </div>
      )}
      <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto text-sm">
        {results.map((c) => (
          <li key={c.corp_code}>
            <button
              type="button"
              onClick={() => onSelect(c)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
                selected?.corp_code === c.corp_code
                  ? "bg-emerald-100/80 dark:bg-emerald-900/30"
                  : ""
              }`}
            >
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {c.corp_name}
              </span>
              <span className="shrink-0 text-xs text-zinc-500">
                {c.corp_code}
                {c.stock_code ? ` · ${c.stock_code}` : ""}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
