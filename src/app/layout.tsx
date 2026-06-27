import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "학급 관리 시스템",
  description: "선생님들을 위한 학급 공지 및 출결 관리 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        {/* 상단 네비게이션 바 (GNB) */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-blue-600">
              학급 관리 시스템
            </Link>
            <nav className="flex gap-6 items-center">
              <Link href="/announcements" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                공지사항
              </Link>
              <Link href="/attendance" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                출결 관리
              </Link>
              <Link href="/observations" className="text-purple-600 hover:text-purple-800 font-bold transition-colors flex items-center gap-1">
                <span>✨</span> AI 관찰일지
              </Link>
              <div className="w-px h-4 bg-gray-300 mx-2"></div>
              <Link href="/settings" className="flex items-center gap-1 text-gray-600 hover:text-blue-600 font-medium transition-colors">
                <span>⚙️</span> 설정
              </Link>
            </nav>
          </div>
        </header>
        
        {/* 메인 콘텐츠 영역 */}
        <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
