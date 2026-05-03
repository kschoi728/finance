import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type AnalyzeBody = {
  companyName?: string;
  corpCode?: string;
  bsnsYear?: string;
  reprtLabel?: string;
  fsLabel?: string;
  rows?: { sj_nm: string; account_nm: string; 당기: string; 전기: string }[];
};

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey?.trim()) {
    return NextResponse.json(
      {
        error:
          "OPENAI_API_KEY가 설정되지 않았습니다. .env.local 또는 배포 환경 변수를 확인하세요.",
      },
      { status: 503 },
    );
  }

  let body: AnalyzeBody;
  try {
    body = (await req.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json({ error: "요청 본문이 올바른 JSON이 아닙니다." }, { status: 400 });
  }

  const rows = body.rows;
  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json(
      { error: "분석할 재무 요약(rows)이 필요합니다." },
      { status: 400 },
    );
  }

  const model =
    process.env.OPENAI_MODEL?.trim() || "gpt-5.4-mini";
  const companyName = body.companyName ?? "(회사명 없음)";
  const corpCode = body.corpCode ?? "";
  const bsnsYear = body.bsnsYear ?? "";
  const reprtLabel = body.reprtLabel ?? "";
  const fsLabel = body.fsLabel ?? "";

  const table = rows
    .map(
      (r) =>
        `- [${r.sj_nm} / ${r.account_nm}] 당기: ${r.당기}, 전기: ${r.전기}`,
    )
    .join("\n");

  const prompt = `당신은 대한민국 상장사 공시 재무제표를 비전문가도 이해할 수 있게 설명하는 도우미입니다.

규칙:
- 한국어로 간결하고 친절하게 작성합니다.
- 투자 매수·매도 조언, 목표주가, 투자 등급은 절대 하지 않습니다.
- 아래 수치는 Open DART 「단일회사 주요계정」 API로 받은 공시 데이터 요약입니다. 수치에 없는 추측은 최소화합니다.
- 손익은 기간(분기/반기/사업)에 따라 해석이 달릴 수 있음을 한 번 언급합니다.

회사: ${companyName} (고유번호 ${corpCode})
사업연도·보고서: ${bsnsYear} / ${reprtLabel}
구분: ${fsLabel}

계정 요약:
${table}

위 내용을 바탕으로 (1) 한 줄 요약 (2) 자산·부채·자본 또는 매출·이익 흐름이 보이는지 (3) 전년/전기 대비 눈에 띄는 변화 (4) 숫자만 믿기 어려운 점이나 공시 한계
네 항목으로 나누어 설명하세요. 마크다운 소제목(##)을 사용해도 됩니다.`;

  const client = new OpenAI({ apiKey });

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
    });

    const text = completion.choices[0]?.message?.content?.trim() ?? "";
    if (!text) {
      return NextResponse.json(
        { error: "모델이 빈 응답을 반환했습니다." },
        { status: 502 },
      );
    }
    return NextResponse.json({ text });
  } catch (e: unknown) {
    if (e instanceof OpenAI.APIError) {
      if (e.status === 429) {
        return NextResponse.json(
          { error: "API 요청 한도에 도달했습니다. 잠시 후 다시 시도하세요." },
          { status: 429 },
        );
      }
      if (e.status === 401) {
        return NextResponse.json(
          { error: "OpenAI API 키가 유효하지 않습니다." },
          { status: 503 },
        );
      }
    }
    return NextResponse.json(
      {
        error:
          "AI 분석 요청에 실패했습니다. OPENAI_API_KEY·OPENAI_MODEL(gpt-5.4-mini 등)을 확인하세요.",
      },
      { status: 503 },
    );
  }
}
