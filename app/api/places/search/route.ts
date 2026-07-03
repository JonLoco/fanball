export const runtime = "nodejs";

import { supabaseServer } from "@/lib/server/supabase-server";

export async function GET(request: Request) {
  const db = supabaseServer;
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  // Require at least 2 characters
  if (q.length < 2) {
    return Response.json({ results: [] });
  }

  // Query TEAMS ONLY — canonical geographic source
  const { data, error } = await db
    .from("teams")
    .select("town_city")
    .ilike("town_city", `%${q}%`);

  if (error) {
    return Response.json({ results: [] });
  }

  // Build unique list of towns
  const towns = new Set<string>();

  for (const row of data ?? []) {
    if (row.town_city) {
      towns.add(row.town_city.trim());
    }
  }

  return Response.json({
    results: Array.from(towns).sort()
  });
}
