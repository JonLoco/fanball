export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET(request: Request) {
  const db = supabaseServer;
  const { searchParams } = new URL(request.url);

  const q = searchParams.get("q") ?? "";
  const like = `%${q}%`;

  const { data, error } = await db
    .from("teams")
    .select("town_city, county, region")
    .or(
      `town_city.ilike.${like},county.ilike.${like},region.ilike.${like}`
    );

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const suggestions = new Set<string>();

  for (const row of data ?? []) {
    if (row.town_city) suggestions.add(row.town_city);
    if (row.county) suggestions.add(row.county);
    if (row.region) suggestions.add(row.region);
  }

  return Response.json({
    query: q,
    results: Array.from(suggestions).sort().slice(0, 20)
  });
}
