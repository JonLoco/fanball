export const runtime = "nodejs";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const cookieStore = await cookies(); // your project uses async cookies

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: async (name: string) => {
          const store = await cookies();
          return store.get(name)?.value;
        },
        set() {},     // no writes allowed here
        remove() {},  // no writes allowed here
      },
    }
  );

  // 1. Fetch team by slug
  const { data: team, error } = await supabase
    .from("teams")
    .select("*")
    .eq("slug", params.slug)
    .single();

  if (error || !team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  return Response.json(team);
}
