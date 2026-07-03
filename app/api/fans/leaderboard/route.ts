export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET(req: NextRequest) {
  const db = supabaseServer;

  const url = new URL(req.url);
  const p = url.searchParams;

  // FILTERS
  const userGender = p.get("user_gender");     // male | female | other
  const userRole   = p.get("user_role");       // fan | creator | business
  const placeType  = p.get("place_type");      // town_city | county | region | nation
  const placeValue = p.get("place_value");     // "Salford", "Lancashire", etc.
  const teamGender = p.get("team_gender");     // men | women
  const teamType   = p.get("team_type");       // fan | creator | business

  // BASE QUERY — FANS
  let query = db
    .from("accounts")
    .select(`
      id,
      full_name,
      nickname,
      gender_id,
      role,
      profile_pic_url,
      user_stats (
        xp_total
      ),
      team_members (
        teams (
          id,
          name,
          slug,
          gender,
          town_city,
          county,
          region,
          nation
        )
      )
    `);

  // USER FILTERS
  if (userGender) query = query.eq("gender_id", userGender);
  if (userRole)   query = query.eq("role", userRole);

  // TEAM FILTERS (via team_members.teams)
  if (teamGender) query = query.eq("team_members.teams.gender", teamGender);
  if (teamType)   query = query.eq("role", teamType);

  // PLACE FILTERS (via team_members.teams)
  if (placeType && placeValue) {
    query = query.eq(`team_members.teams.${placeType}`, placeValue);
  }

  // SORTING — XP is the true stored value, points are derived
  query = query
    .order("user_stats.xp_total", { ascending: false })
    .order("full_name", { ascending: true });

  const { data, error } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // SCORING LOGIC
  const DIVISOR = 100; // same as team leaderboard

  // FLATTEN + COMPUTE POINTS
  const leaderboard = (data ?? []).map((u) => {
    const xp = u.user_stats?.xp_total ?? 0;
    const points = xp / DIVISOR;

    const team = u.team_members?.[0]?.teams ?? null;

    return {
      id: u.id,
      full_name: u.full_name,
      nickname: u.nickname,
      gender: u.gender_id,
      role: u.role,
      profile_pic_url: u.profile_pic_url,
      xp_total: xp,
      points,
      team: team
        ? {
            id: team.id,
            name: team.name,
            slug: team.slug,
            gender: team.gender,
            town_city: team.town_city,
            county: team.county,
            region: team.region,
            nation: team.nation,
          }
        : null,
    };
  });

  return Response.json({
    filters: {
      userGender,
      userRole,
      placeType,
      placeValue,
      teamGender,
      teamType,
    },
    total: leaderboard.length,
    leaderboard,
  });
}
