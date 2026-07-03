export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";
import { generateFTCode } from "../../../../../generateFTCode";

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  const { slug } = params;

  const db = supabaseServer;

  // 1. Get current user
  const {
    data: { user }
  } = await db.auth.getUser();

  if (!user) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  // 2. Get team (id + name)
  const { data: team, error: teamError } = await db
    .from("teams")
    .select("id, name")
    .eq("slug", slug)
    .single();

  if (teamError || !team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  // 3. Count existing members for this team
  const { count, error: countError } = await db
    .from("team_members")
    .select("*", { count: "exact", head: true })
    .eq("team_id", team.id);

  if (countError) {
    return Response.json({ error: "Failed to count members" }, { status: 500 });
  }

  const nextIndex = (count ?? 0) + 1;
  const memberNumber = generateFTCode(team.name, nextIndex);

  // 4. Insert or update membership
  const { error: insertError } = await db.from("team_members").upsert({
    user_id: user.id,
    team_id: team.id,
    member_number: memberNumber,
    joined_at: new Date().toISOString()
  });

  if (insertError) {
    return Response.json({ error: insertError.message }, { status: 500 });
  }

  // 5. Increment team fan count
  await db.rpc("increment_team_fans", { team_id_input: team.id });

  return Response.json({
    success: true,
    member_number: memberNumber
  });
}
