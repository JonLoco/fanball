import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function GET() {
  const cookieStore = await cookies(); // ⭐ async in your project

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: async (name: string) => {
          const store = await cookies();
          return store.get(name)?.value;
        },
        set() {},     // ⭐ no writes allowed here
        remove() {},  // ⭐ no writes allowed here
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return Response.json({ user });
}
