import { NextRequest, NextResponse } from "next/server";
import { normalizeDartCorpCode } from "@/lib/corp-code";
import type { FnlttSinglResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const REPRT_CODES = new Set(["11011", "11012", "11013", "11014"]);

export async function GET(req: NextRequest) {
  const key = process.env.OPENDART_API_KEY;
  if (!key) {
    return NextResponse.json(
      {
        error:
          "서버에 Open DART API 키가 설정되지 않았습니다. 배포 환경에서 OPENDART_API_KEY를 설정하세요.",
      },
      { status: 503 },
    );
  }

  const corpCodeRaw = req.nextUrl.searchParams.get("corp_code");
  const corpCode = normalizeDartCorpCode(corpCodeRaw);
  const bsnsYear = req.nextUrl.searchParams.get("bsns_year")?.trim();
  const reprtCode = req.nextUrl.searchParams.get("reprt_code")?.trim();

  if (!corpCode) {
    return NextResponse.json(
      { error: "유효한 corp_code(고유번호)가 필요합니다. 8자리 숫자입니다." },
      { status: 400 },
    );
  }
  if (!bsnsYear || !/^\d{4}$/.test(bsnsYear)) {
    return NextResponse.json(
      { error: "bsns_year는 4자리 사업연도여야 합니다." },
      { status: 400 },
    );
  }
  const y = Number.parseInt(bsnsYear, 10);
  const currentY = new Date().getFullYear();
  if (y < 2015 || y > currentY + 1) {
    return NextResponse.json(
      { error: "사업연도는 2015년부터 현재 연도 기준으로 유효한 범위여야 합니다." },
      { status: 400 },
    );
  }
  if (!reprtCode || !REPRT_CODES.has(reprtCode)) {
    return NextResponse.json(
      { error: "reprt_code가 유효하지 않습니다." },
      { status: 400 },
    );
  }

  const url = new URL("https://opendart.fss.or.kr/api/fnlttSinglAcnt.json");
  url.searchParams.set("crtfc_key", key);
  url.searchParams.set("corp_code", corpCode);
  url.searchParams.set("bsns_year", bsnsYear);
  url.searchParams.set("reprt_code", reprtCode);

  try {
    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Open DART 서버 응답이 올바르지 않습니다." },
        { status: 502 },
      );
    }

    const data = (await res.json()) as FnlttSinglResponse;
    if (data.status !== "000") {
      return NextResponse.json(
        {
          error: data.message ?? "Open DART 오류",
          dartStatus: data.status,
        },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Open DART에 연결할 수 없습니다. 네트워크를 확인하세요." },
      { status: 503 },
    );
  }
}
