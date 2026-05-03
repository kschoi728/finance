"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Open DART fetch updates loading/error in effect */
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CorpIndexRow, FnlttSinglRow } from "@/lib/types";
import { formatKrw } from "@/lib/amount";
import {
  dedupeFnlttRows,
  rowsToChartPoints,
} from "@/lib/financial";

type Props = {
  corp: CorpIndexRow | null;
  bsnsYear: string;
  reprtCode: string;
  fsDiv: "CFS" | "OFS";
  onSummaryReady: (
    rows: {
      sj_nm: string;
      account_nm: string;
      당기: string;
      전기: string;
    }[],
  ) => void;
};

export function FinancialCharts({
  corp,
  bsnsYear,
  reprtCode,
  fsDiv,
  onSummaryReady,
}: Props) {
  const [raw, setRaw] = useState<FnlttSinglRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sjTab, setSjTab] = useState<"BS" | "IS">("BS");

  useEffect(() => {
    if (!corp) {
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const url = new URL("/api/financial", window.location.origin);
    url.searchParams.set("corp_code", corp.corp_code);
    url.searchParams.set("bsns_year", bsnsYear);
    url.searchParams.set("reprt_code", reprtCode);

    void (async () => {
      try {
        const res = await fetch(url.toString());
        const data = (await res.json()) as {
          list?: FnlttSinglRow[];
          error?: string;
        };
        if (!res.ok) {
          if (!cancelled) {
            setError(data.error ?? "데이터를 불러오지 못했습니다.");
            setRaw(null);
            onSummaryReady([]);
          }
          return;
        }
        if (!cancelled) {
          setRaw(data.list ?? []);
        }
      } catch {
        if (!cancelled) {
          setError("네트워크 오류가 발생했습니다.");
          setRaw(null);
          onSummaryReady([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // onSummaryReady는 부모에서 useCallback으로 고정하는 것이 good practice입니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corp, bsnsYear, reprtCode]);

  const filtered = useMemo(() => {
    if (!raw) return [];
    return dedupeFnlttRows(
      raw.filter((r) => r.fs_div === fsDiv && r.sj_div === sjTab),
    );
  }, [raw, fsDiv, sjTab]);

  const chartData = useMemo(() => {
    return rowsToChartPoints(filtered)
      .filter((d) => d.당기 != null || d.전기 != null)
      .map((d) => ({
        account_nm: d.account_nm,
        당기: d.당기 ?? 0,
        전기: d.전기 ?? 0,
      }));
  }, [filtered]);

  const rceptNo = raw?.[0]?.rcept_no;

  useEffect(() => {
    const summary = filtered.map((r) => ({
      sj_nm: r.sj_nm,
      account_nm: r.account_nm,
      당기: r.thstrm_amount || "—",
      전기: r.frmtrm_amount || "—",
    }));
    onSummaryReady(summary);
  }, [filtered, onSummaryReady]);

  if (!corp) {
    return (
      <section className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/50 p-8 text-center text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-400">
        회사를 선택하면 Open DART에서 주요계정을 불러와 차트로 표시합니다.
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          3. 주요계정 시각화
        </h2>
        {rceptNo && (
          <a
            href={`https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rceptNo}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-emerald-600 underline-offset-2 hover:underline dark:text-emerald-400"
          >
            DART 공시 원문 보기
          </a>
        )}
      </div>

      {loading && (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Open DART에서 불러오는 중…
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}

      {!loading && !error && chartData.length === 0 && raw && raw.length > 0 && (
        <p className="mt-4 text-sm text-amber-800 dark:text-amber-200">
          선택한 재무제표 구분({fsDiv})에 해당하는 {sjTab === "BS" ? "재무상태표" : "손익계산서"} 항목이 없습니다. 연결/개별을 바꿔 보세요.
        </p>
      )}

      <div className="mt-4 flex gap-2">
        {(
          [
            { k: "BS" as const, label: "재무상태표" },
            { k: "IS" as const, label: "손익계산서" },
          ] as const
        ).map(({ k, label }) => (
          <button
            key={k}
            type="button"
            onClick={() => setSjTab(k)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              sjTab === k
                ? "bg-emerald-600 text-white"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="mt-6 h-[420px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 8, bottom: 80 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
              <XAxis
                dataKey="account_nm"
                tick={{ fontSize: 11, fill: "currentColor" }}
                interval={0}
                angle={-35}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tickFormatter={(v) =>
                  Number(v) >= 1e12
                    ? `${(Number(v) / 1e12).toFixed(1)}조`
                    : Number(v) >= 1e8
                      ? `${(Number(v) / 1e8).toFixed(0)}억`
                      : String(v)
                }
                width={56}
                tick={{ fontSize: 11, fill: "currentColor" }}
              />
              <Tooltip
                formatter={(value) => {
                  if (typeof value === "number" && Number.isFinite(value)) {
                    return formatKrw(value);
                  }
                  if (value == null) return "—";
                  return String(value);
                }}
                labelFormatter={(l) => String(l)}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e4e4e7",
                }}
              />
              <Legend />
              <Bar dataKey="당기" fill="#059669" name="당기" radius={[4, 4, 0, 0]} />
              <Bar dataKey="전기" fill="#6366f1" name="전기" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-zinc-800 dark:text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-2 pr-4 font-medium">계정</th>
                <th className="py-2 pr-4 font-medium">당기</th>
                <th className="py-2 font-medium">전기</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={`${r.ord}-${r.account_nm}`}
                  className="border-b border-zinc-100 dark:border-zinc-900"
                >
                  <td className="py-2 pr-4">{r.account_nm}</td>
                  <td className="py-2 pr-4 tabular-nums">{r.thstrm_amount}</td>
                  <td className="py-2 tabular-nums">{r.frmtrm_amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
