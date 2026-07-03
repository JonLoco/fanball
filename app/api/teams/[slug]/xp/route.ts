export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const db = supabaseServer;

  const body = await request.json();
  const { xp, reason, user_id } = body;

  // 1. Get team ID from slug
  const { data: team, error: teamError } = await db
    .from("teams")
    .select("id")
    .eq("slug", params.slug)
    .single();

  if (teamError || !team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  // 2. Insert XP event
  const { error: insertError } = await db.from("team_xp_events").insert({
    team_id: team.id,
    user_id,
    xp_amount: xp,
    reason
  });

  if (insertError) {
    return Response.json({ error: insertError.message }, { status: 500 });
  }

  // 3. Increment team XP
  await db.rpc("increment_team_xp", {
    team_id_input: team.id,
    xp_input: xp
  });

  return Response.json({ success: true });
}
