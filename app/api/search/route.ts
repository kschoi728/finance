import { readFileSync } from "fs";
import { join } from "path";
import { NextRequest, NextResponse } from "next/server";
import type { CorpIndexRow } from "@/lib/types";

export const dynamic = "force-dynamic";

let cached: CorpIndexRow[] | null = null;

function loadIndex(): CorpIndexRow[] {
  if (cached) return cached;
  const path = join(process.cwd(), "public", "corp-index.json");
  const raw = readFileSync(path, "utf8");
  cached = JSON.parse(raw) as CorpIndexRow[];
  return cached;
}

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    if (q.length < 1) {
      return NextResponse.json({ results: [] satisfies CorpIndexRow[] });
    }

    const index = loadIndex();
    const lower = q.toLowerCase();

    const results = index
      .filter((c) => {
        if (c.corp_name.includes(q)) return true;
        if (c.corp_name.toLowerCase().includes(lower)) return true;
        if (c.stock_code && c.stock_code.includes(q)) return true;
        if (c.corp_eng_name && c.corp_eng_name.toLowerCase().includes(lower))
          return true;
        if (c.corp_code.includes(q)) return true;
        return false;
      })
      .slice(0, 50);

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "회사 목록을 불러오지 못했습니다. 빌드 시 corp-index.json이 생성됐는지 확인하세요." },
      { status: 500 },
    );
  }
}
