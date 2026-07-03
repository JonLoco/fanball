export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET(req: NextRequest) {
  const db = supabaseServer;

  const url = new URL(req.url);
  const p = url.searchParams;

  // FILTERS
  const teamGender = p.get("team_gender");     // men | women
  const teamType   = p.get("team_type");       // fan | creator | business (from accounts.role)
  const placeType  = p.get("place_type");      // town_city | county | region | nation
  const placeValue = p.get("place_value");     // "Salford", "Lancashire", etc.
  const userGender = p.get("user_gender");     // male | female | other
  const userRole   = p.get("user_role");       // fan | creator | business

  // BASE QUERY
  let query = db
    .from("teams")
    .select(`
      id,
      name,
      slug,
      gender,
      town_city,
      county,
      region,
      nation,
      team_stats ( xp_total ),
      team_members (
        accounts (
          gender_id,
          role
        )
      )
    `);

  // TEAM FILTERS
  if (teamGender) {
    query = query.eq("gender", teamGender);
  }

  if (placeType && placeValue) {
    query = query.eq(placeType, placeValue);
  }

  // USER FILTERS (via team_members.accounts)
  if (userGender) {
    query = query.eq("team_members.accounts.gender_id", userGender);
  }

  if (userRole) {
    query = query.eq("team_members.accounts.role", userRole);
  }

  // TEAM TYPE FILTER (fan / creator / business)
  // This is NOT a column on teams — it comes from accounts.role
  if (teamType) {
    query = query.eq("team_members.accounts.role", teamType);
  }

  // SORTING — XP is the true stored value, points are derived
  query = query
    .order("team_stats.xp_total", { ascending: false })
    .order("name", { ascending: true });

  const { data, error } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // SCORING LOGIC
  const DIVISOR = 100; // adjust if needed

  // FLATTEN + COMPUTE POINTS
  const leaderboard = (data ?? []).map((t) => {
    const xp = t.team_stats?.xp_total ?? 0;
    const points = xp / DIVISOR;

    return {
      id: t.id,
      name: t.name,
      slug: t.slug,
      gender: t.gender, // men | women
      town_city: t.town_city,
      county: t.county,
      region: t.region,
      nation: t.nation,
      xp_total: xp,
      points,
      members: t.team_members?.length ?? 0,
    };
  });

  return Response.json({
    filters: {
      teamGender,
      teamType,
      placeType,
      placeValue,
      userGender,
      userRole,
    },
    total: leaderboard.length,
    leaderboard,
  });
}
