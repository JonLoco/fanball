export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const db = supabaseServer;

  // 1. Get team ID from slug
  const { data: team, error: teamError } = await db
    .from("teams")
    .select("id")
    .eq("slug", params.slug)
    .single();

  if (teamError || !team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  // 2. Get team stats
  const { data: stats, error } = await db
    .from("team_stats")
    .select("*")
    .eq("team_id", team.id)
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(stats);
}
