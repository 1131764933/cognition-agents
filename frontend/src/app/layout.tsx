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
  title: "认知学习工作台",
  description: "本地优先的认知学习闭环工作流",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="app-shell">
          <header className="topbar">
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">
                <span className="sui-mark">S</span>
                <span className="learn-mark">学习</span>
              </span>
              <span className="brand-text">
                <strong>认知学习工作台</strong>
                <small>Sui 风格轻量学习控制台</small>
              </span>
            </div>
            <nav className="nav">
              <Link href="/">总览</Link>
              <Link href="/input">输入台</Link>
              <Link href="/cognition/mindmap">认知推导</Link>
              <Link href="/execution">执行台</Link>
              <Link href="/feedback">反馈</Link>
              <Link href="/control/console">控制台</Link>
              <Link href="/archive">归档台</Link>
            </nav>
          </header>
          <main className="container">{children}</main>
        </div>
      </body>
    </html>
  );
}
