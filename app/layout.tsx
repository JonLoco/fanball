// @ts-nocheck
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/app/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://superfans.app"),
  title: "Superfans – Loyal Rumble Leagues, XP, Teams, and Rankings",
  description: "Join your fan team, earn XP, climb leagues.",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Superfans",
    description: "Fans vs Fans",
    url: "https://superfans.app",
    siteName: "Superfans",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full w-full antialiased`}
    >
      <body className="h-full w-full flex flex-col bg-transparent text-gray-900">

        {/* ⭐ Your original header restored */}
        <Header />

        {/* ⭐ Page content */}
        <main className="flex-1 w-full">{children}</main>

        {/* ⭐ Your original footer restored */}
        <footer className="py-6 text-center bg-purple-900 text-sm text-[#ffbf00]">
          Superfans © {new Date().getFullYear()}
        </footer>

      </body>
    </html>
  );
}
