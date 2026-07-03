export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { supabaseAdmin } from "@/app/_lib/supabase-admin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";

  if (q.length < 2) {
    return Response.json({ results: [] });
  }

  const { data, error } = await supabaseAdmin
    .from("teams")
    .select("name")
    .ilike("name", `${q}%`)
    .limit(10);

  return Response.json({
    results: data?.map(t => t.name) ?? []
  });
}
