import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "재무 데이터 시각화·분석",
  description:
    "Open DART 단일회사 주요계정과 Gemini로 공시 재무를 시각화·해설합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
