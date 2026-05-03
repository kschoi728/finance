# 재무 데이터 시각화·분석

Open DART **단일회사 주요계정** API와 **OpenAI**(기본 `gpt-5.4-mini`)를 사용하는 Next.js 앱입니다. 회사 고유번호는 Open DART 배포 `CORP_CODE` XML(`corp.xml`)을 빌드 시 JSON으로 변환해 검색합니다.

## 사전 준비

1. **고유번호 XML**  
   [Open DART 개발가이드](https://opendart.fss.or.kr/guide/main.do?apiGrpCd=DE)에서 회사 고유번호 파일을 받아 프로젝트 루트의 `data/corp.xml`에 둡니다.

2. **환경 변수**  
   루트에 `.env.local`을 만들고(저장소에 커밋하지 마세요), Vercel에는 동일 키를 **Environment Variables**로 등록합니다.

| 변수 | 설명 |
|------|------|
| `OPENDART_API_KEY` | Open DART 인증키(40자) |
| `OPENAI_API_KEY` | OpenAI API 키 |
| `OPENAI_MODEL` | (선택) 기본값 `gpt-5.4-mini` |

`.env.example`에 이름만 정의되어 있습니다.

## 로컬 실행

```bash
npm install
npm run dev
```

`npm run dev`는 실행 전 `corp-index.json`을 재생성합니다.

## Vercel 배포

- **Build Command**: `npm run build` (기본값 — `prebuild`에서 `corp-index.json` 생성)
- **Output**: Next.js 기본
- 저장소에 `data/corp.xml`과 생성된 `public/corp-index.json`이 포함되어야 검색이 동작합니다. XML을 갱신한 뒤 다시 배포하세요.

## API 키 보안

키가 유출된 적이 있다면 Open DART·OpenAI 대시보드에서 **즉시 재발급·폐기**하세요. 클라이언트(`NEXT_PUBLIC_*`)로 키를 노출하지 마세요.
