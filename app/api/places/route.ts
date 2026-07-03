export const runtime = "nodejs";

import { aggregateBy } from "@/lib/aggregation";


import { supabaseServer } from "@/lib/server/supabase-server";

import {
  TeamRow,
  aggregateTownLP,
  aggregateCountyLP,
  aggregateRegionLP
} from "@/lib/aggregation";

export async function GET() {
  const db = supabaseServer;

  const { data, error } = await db
    .from("teams")
    .select(`
      id,
      town_city,
      county,
      region,
      nation,
      team_stats ( xp_total )
    `);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const rows: TeamRow[] = (data ?? []).map((t) => ({
    town: t.town_city,
    county: t.county,
    region: t.region,
    nation: t.nation,
    lp: t.team_stats?.xp_total ?? 0
  }));

  const topTown = aggregateTownLP(rows);
  const topCounty = aggregateCountyLP(rows);
  const topRegion = aggregateRegionLP(rows);

  return Response.json({
    town: topTown ?? "—",
    county: topCounty ?? "—",
    region: topRegion ?? "—",
    england: "England",
    scotland: "Scotland"
  });
}
