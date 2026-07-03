import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function POST() {
  const cookieStore = cookies(); // ⭐ synchronous in route handlers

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

  await supabase.auth.signOut();

  return Response.redirect("/");
}
