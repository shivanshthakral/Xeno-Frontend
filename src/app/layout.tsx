import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "../components/Providers";
import Sidebar from "../components/layout/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Powered CRM Growth Command Center",
  description: "AI-Native CRM & Predictive Campaign Growth Engine",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full bg-slate-950 text-slate-100 flex flex-row overflow-hidden font-sans">
        <Providers>
          {/* Main layout sidebar navigation */}
          <Sidebar />
          
          {/* Central Workspace Scroll Container */}
          <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-slate-950">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
