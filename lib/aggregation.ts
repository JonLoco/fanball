export type TeamRow = {
  town: string | null;
  county: string | null;
  region: string | null;
  nation: string | null;
  lp: number;
};

// Generic aggregator
export function aggregateBy(
  rows: TeamRow[],
  key: keyof TeamRow
): string | null {
  const totals: Record<string, number> = {};

  for (const r of rows) {
    const value = r[key];
    if (typeof value === "string") {
      totals[value] = (totals[value] ?? 0) + r.lp;
    }
  }

  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] ?? null;
}

// Named wrappers (your API expects these)
export function aggregateTownLP(rows: TeamRow[]): string | null {
  return aggregateBy(rows, "town");
}

export function aggregateCountyLP(rows: TeamRow[]): string | null {
  return aggregateBy(rows, "county");
}

export function aggregateRegionLP(rows: TeamRow[]): string | null {
  return aggregateBy(rows, "region");
}
