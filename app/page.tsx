"use client";

import { useCallback, useState } from "react";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { CompanySearch } from "@/components/CompanySearch";
import { FinancialCharts } from "@/components/FinancialCharts";
import { FinancialFilters } from "@/components/FinancialFilters";
import type { CorpIndexRow } from "@/lib/types";

const defaultYear = String(new Date().getFullYear() - 1);

export default function Home() {
  const [corp, setCorp] = useState<CorpIndexRow | null>(null);
  const [filters, setFilters] = useState({
    bsnsYear: defaultYear,
    reprtCode: "11011",
    fsDiv: "CFS" as "CFS" | "OFS",
  });

  const [summaryRows, setSummaryRows] = useState<
    {
      sj_nm: string;
      account_nm: string;
      당기: string;
      전기: string;
    }[]
  >([]);

  const onSummaryReady = useCallback(
    (
      rows: {
        sj_nm: string;
        account_nm: string;
        당기: string;
        전기: string;
      }[],
    ) => {
      setSummaryRows(rows);
    },
    [],
  );

  return (
    <div className="min-h-full bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-black">
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <p className="text-sm font-medium uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Open DART · OpenAI
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            재무 데이터 시각화·분석
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
            고유번호로 회사를 찾고, 단일회사 주요계정 API 데이터를 차트로 보고
            AI가 쉬운 말로 풀어 드립니다. 실제 공시 데이터만 사용합니다.
          </p>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">
        <CompanySearch onSelect={setCorp} selected={corp} />
        <FinancialFilters
          bsnsYear={filters.bsnsYear}
          reprtCode={filters.reprtCode}
          fsDiv={filters.fsDiv}
          onChange={setFilters}
        />
        <FinancialCharts
          key={corp?.corp_code ?? "none"}
          corp={corp}
          bsnsYear={filters.bsnsYear}
          reprtCode={filters.reprtCode}
          fsDiv={filters.fsDiv}
          onSummaryReady={onSummaryReady}
        />
        <AnalysisPanel
          corp={corp}
          bsnsYear={filters.bsnsYear}
          reprtCode={filters.reprtCode}
          fsDiv={filters.fsDiv}
          summaryRows={summaryRows}
        />
      </main>

      <footer className="border-t border-zinc-200 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
        데이터 출처: 금융감독원 전자공시 Open DART. AI 응답은 참고용이며 오류가
        있을 수 있습니다.
      </footer>
    </div>
  );
}
