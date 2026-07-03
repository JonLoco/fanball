// @ts-nocheck
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export default async function Header() {
  // ⭐ Next.js 16 requires await here
  const cookieStore = await cookies();

const supabase = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    cookies: {
      get(name) {
        return cookieStore.get(name)?.value;
      },
      getAll() {
        return cookieStore.getAll().map((c) => ({
          name: c.name,
          value: c.value,
        }));
      },
      
    },
  }
);


  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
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
  );
}
