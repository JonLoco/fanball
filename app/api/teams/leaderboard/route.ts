export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET() {
  const db = supabaseServer;

  const { data, error } = await db
    .from("team_stats")
    .select("team_id, xp_total, fans_count")
    .order("xp_total", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
}
