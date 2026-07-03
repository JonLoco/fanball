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
    .select("id, name")
    .eq("slug", params.slug)
    .single();

  if (teamError || !team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  // 2. Get all members of this team
  const { data: members, error: membersError } = await db
    .from("team_members")
    .select(`
      user_id,
      member_number,
      joined_at,
      accounts (
        full_name,
        avatar_url
      )
    `)
    .eq("team_id", team.id)
    .order("joined_at", { ascending: true });

  if (membersError) {
    return Response.json({ error: membersError.message }, { status: 500 });
  }

  return Response.json({
    team: team.name,
    total: members.length,
    members
  });
}
