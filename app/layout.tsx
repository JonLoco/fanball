import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: async (name: string) => {
          const store = await cookies();
          return store.get(name)?.value;
        },
        set: async (name: string, value: string, options: any) => {
          const store = await cookies();
          store.set({ name, value, ...options });
        },
        remove: async (name: string, options: any) => {
          const store = await cookies();
          store.set({ name, value: "", ...options });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full w-full antialiased`}
    >
      <body className="h-full w-full flex flex-col bg-transparent text-gray-900">

        <header className="w-full bg-purple-900 text-[#ffbf00] shadow-md">
          <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-6">
            <div className="text-2xl font-bold">Welcome To Superfans</div>

            <nav className="flex gap-6 text-sm font-medium">
              <a href="/news" className="hover:text-blue-300">News</a>
              <a href="/teams" className="hover:text-blue-300">Teams</a>
              <a href="/leagues" className="hover:text-blue-300">Leagues</a>

              {user ? (
                <form action="/api/auth/logout" method="post">
                  <button className="hover:text-blue-300">Logout</button>
                </form>
              ) : (
                <a href="/login" className="hover:text-blue-300">Login</a>
              )}
            </nav>
          </div>
        </header>

        <main className="flex-1 w-full">{children}</main>

        <footer className="py-6 text-center bg-purple-900 text-sm text-[#ffbf00]">
          Superfans © {new Date().getFullYear()}
        </footer>

      </body>
    </html>
  );
}
