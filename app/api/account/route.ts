import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ account: null }, { status: 400 });
  }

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

  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq("user_id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ account: null }, { status: 404 });
  }

  return NextResponse.json({ account: data });
}
