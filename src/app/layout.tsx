import type { Metadata } from "next";
import { Suspense } from "react";
import { Hind_Siliguri } from "next/font/google";
import { Toaster } from "react-hot-toast";
import AiChatWidget from "@/components/AiChatWidget";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Bechedaw.com — Community Buy & Sell Marketplace",
  description:
    "Buy and sell pre-owned goods in your community with verified sellers, moderated listings and secure payments.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="bechedaw" className={hindSiliguri.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <Suspense fallback={<div className="h-[65px] border-b border-base-300 bg-base-100" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
        <AiChatWidget />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
