export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET(request: Request) {
  const db = supabaseServer;
  const { searchParams } = new URL(request.url);

  const role = searchParams.get("role");
  const gender = searchParams.get("gender");
  const type = searchParams.get("type");
  const town_city = searchParams.get("town_city");
  const county = searchParams.get("county");
  const region = searchParams.get("region");

  console.log("LEAGUES API PARAMS:", {
    role,
    gender,
    type,
    town_city,
    county,
    region
  });

  /* ---------------------------------------------------------
     ⭐ 1. STATIC TABLE (Fan Teams)
     /api/leagues?type=teams
  --------------------------------------------------------- */
  if (type === "teams") {
    const { data: teams } = await db
      .from("teams")
      .select("id, name")
      .order("name", { ascending: true });

    const sorted = (teams ?? []).sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    return Response.json({
      items: sorted.slice(0, 10)
    });
  }

  const isUserGender =
    gender === "male" || gender === "female" || gender === "other";

  const isTeamGender =
    gender === "men" || gender === "women";

  /* ---------------------------------------------------------
     ⭐ 2. USER MODE (role or user gender)
  --------------------------------------------------------- */
  if (role || isUserGender) {
    let query = db
      .from("accounts")
      .select("id, full_name, nickname, role, gender_id");

    if (role) query = query.eq("role", role);
    if (isUserGender) query = query.eq("gender_id", gender);

    const { data: accounts } = await query;

    if (!accounts || accounts.length === 0) {
      return Response.json({ items: [{ id: "0", name: "—" }] });
    }

    const users = accounts.map((u) => ({
      id: u.id,
      name: u.nickname ?? u.full_name ?? "Unknown"
    }));

    const sorted = users.sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    return Response.json({ items: sorted.slice(0, 10) });
  }

  /* ---------------------------------------------------------
     ⭐ 3. PLACE MODE (towns, counties, regions)
  --------------------------------------------------------- */

  if (town_city === "all") {
    const { data } = await db
      .from("teams")
      .select("town_city")
      .not("town_city", "is", null);

    const rows = data ?? [];
    const unique = [...new Set(rows.map(t => t.town_city))].sort();

    return Response.json({
      items: unique.slice(0, 10).map(name => ({ id: name, name }))
    });
  }

  if (county === "all") {
    const { data } = await db
      .from("teams")
      .select("county")
      .not("county", "is", null);

    const rows = data ?? [];
    const unique = [...new Set(rows.map(t => t.county))].sort();

    return Response.json({
      items: unique.slice(0, 10).map(name => ({ id: name, name }))
    });
  }

  if (region === "all") {
    const { data } = await db
      .from("teams")
      .select("region")
      .not("region", "is", null);

    const rows = data ?? [];
    const unique = [...new Set(rows.map(t => t.region))].sort();

    return Response.json({
      items: unique.slice(0, 10).map(name => ({ id: name, name }))
    });
  }

  /* ---------------------------------------------------------
     ⭐ 4. TEAM MODE (default)
  --------------------------------------------------------- */

  let query = db
    .from("teams")
    .select("id, name, gender, town_city, county, region");

  if (isTeamGender) query = query.eq("gender", gender);

  if (town_city && town_city !== "all") query = query.eq("town_city", town_city);
  if (county && county !== "all") query = query.eq("county", county);
  if (region && region !== "all") query = query.eq("region", region);

  const { data: teams } = await query;

  const sortedTeams = (teams ?? []).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return Response.json({ items: sortedTeams.slice(0, 10) });
}
