import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ErrorBoundary from "@/components/ErrorBoundary";
import type { Metadata } from "next";
import { Tangerine } from "next/font/google";
import { Providers } from "./providers";

const tangerine = Tangerine({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-tangerine",
});

export const metadata: Metadata = {
  title: "MagicWave Studio | Marathi Wedding Invitation Videos",
  description:
    "Create stunning Marathi wedding invitation video templates with MagicWave Studio. Easy, customizable, and unique designs for your special day.",
  keywords: [
    "Marathi wedding",
    "Marathi wedding invitation",
    "wedding invitation video",
    "Marathi wedding invitation video",
    "Marathi wedding invitation video templates",
    "MagicWave Studio",
    "digital wedding card",
  ],
  openGraph: {
    title: "MagicWave Studio - Marathi Wedding Invitation Videos",
    description:
      "Beautiful and customizable Marathi wedding invitation video templates.",
    url: "https://magicwave-studio.com",
    siteName: "MagicWave Studio",
    images: [
      {
        url: "/CircularLogo.png",
        width: 1200,
        height: 630,
        alt: "MagicWave Studio",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased ${tangerine.variable}`}>
        {/* 🌸 Global Fixed Background */}
        <div
          className="fixed inset-0 -z-10"
          style={{
            background: `linear-gradient(45deg, #FFB3D9 0%, #FFD1DC 20%, #FFF0F5 40%, #E6F3FF 60%, #D1E7FF 80%, #C7E9F1 100%)`,
          }}
        />

        {/* ✅ Wrap everything in SessionProvider and ErrorBoundary */}
        <Providers>
          <ErrorBoundary>
            <Navbar />
            <main className="relative z-10">{children}</main>
            <Footer />
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
