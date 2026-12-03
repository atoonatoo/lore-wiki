import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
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
  title: {
    default: "로어위키",
    template: "%s - 로어위키",
  },
  description: "개인용 로컬 나무위키. 문서는 content 폴더의 마크다운 파일로 저장됩니다.",
};

const themeInit = `
try {
  var stored = localStorage.getItem("theme");
  var dark = stored === "dark" || (stored !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas font-sans text-ink">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInit}
        </Script>
        <div className="flex min-h-full flex-col">
          <Header />
          <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-6">
            <main className="min-w-0">{children}</main>
            <Suspense
              fallback={
                <aside className="rounded-lg border border-line bg-surface p-4">
                  <h2 className="border-b-2 border-accent pb-2 text-base font-semibold">최근 변경</h2>
                  <p className="mt-3 text-sm text-muted">불러오는 중…</p>
                </aside>
              }
            >
              <Sidebar />
            </Suspense>
          </div>
        </div>
      </body>
    </html>
  );
}
