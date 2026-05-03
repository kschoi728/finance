"use client";

import { useState } from "react";
import type { CorpIndexRow } from "@/lib/types";
import { reprtLabel } from "@/lib/financial";

type SummaryRow = {
  sj_nm: string;
  account_nm: string;
  당기: string;
  전기: string;
};

type Props = {
  corp: CorpIndexRow | null;
  bsnsYear: string;
  reprtCode: string;
  fsDiv: "CFS" | "OFS";
  summaryRows: SummaryRow[];
};

export function AnalysisPanel({
  corp,
  bsnsYear,
  reprtCode,
  fsDiv,
  summaryRows,
}: Props) {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canRun = corp && summaryRows.length > 0;

  async function run() {
    if (!corp || summaryRows.length === 0) return;
    setLoading(true);
    setError(null);
    setText(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: corp.corp_name,
          corpCode: corp.corp_code,
          bsnsYear,
          reprtLabel: reprtLabel(reprtCode),
          fsLabel: fsDiv === "CFS" ? "연결재무제표(CFS)" : "개별재무제표(OFS)",
          rows: summaryRows.slice(0, 24),
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "분석에 실패했습니다.");
        return;
      }
      setText(data.text ?? "");
    } catch {
      setError("요청 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        4. 쉬운 해설 (GPT-5.4 mini)
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        표에 표시된 주요계정 요약을 바탕으로 비전문가용 설명을 생성합니다. 투자
        조언이 아닙니다.
      </p>
      <button
        type="button"
        disabled={!canRun || loading}
        onClick={() => void run()}
        className="mt-4 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {loading ? "분석 중…" : "AI로 쉽게 해석하기"}
      </button>
      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}
      {text && (
        <article className="mt-6 max-w-none rounded-xl bg-zinc-50 px-5 py-4 text-sm leading-relaxed text-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-200">
          {text.split("\n").map((line, i) => {
            const h = line.match(/^##\s+(.+)/);
            if (h) {
              return (
                <h3
                  key={i}
                  className="mt-4 text-base font-semibold text-zinc-900 first:mt-0 dark:text-zinc-100"
                >
                  {h[1]}
                </h3>
              );
            }
            if (line.trim() === "") {
              return <br key={i} />;
            }
            return (
              <p key={i} className="text-zinc-800 dark:text-zinc-200">
                {line}
              </p>
            );
          })}
        </article>
      )}
    </section>
  );
}
