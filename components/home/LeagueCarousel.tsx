"use client";

import { useEffect, useState, startTransition } from "react";

type LeagueTeam = {
  id: string;
  name: string;
  xp_total: number;
  lp_total?: number;
};

const ROTATION = [
  { title: "Top Fans", params: { role: "fan" } },
  { title: "Top Creators", params: { role: "creator" } },
  { title: "Top Businesses", params: { role: "business" } },
  { title: "Men’s Teams", params: { gender_id: "male" } },
  { title: "Women’s Teams", params: { gender_id: "female" } },
  { title: "Top Towns", params: { town_city: "all" } },
  { title: "Top Counties", params: { county: "all" } },
  { title: "Top Regions", params: { region: "all" } },
];

export default function LeagueCarousel() {
  // Static table
  const [fanTeams, setFanTeams] = useState<LeagueTeam[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/leagues?type=teams", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to fetch leagues");

        const json = await res.json();

        startTransition(() => {
          setFanTeams(json.items ?? []);
        });
      } catch (err) {
        console.warn("LeagueCarousel initial fetch failed:", err);
      }
    };

    load();
  }, []);

  // Rotating carousel
  const [index, setIndex] = useState(0);
  const [league, setLeague] = useState<LeagueTeam[]>([]);
  const [prevLeague, setPrevLeague] = useState<LeagueTeam[]>([]);
  const [sliding, setSliding] = useState(false);

  const current = ROTATION[index];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % ROTATION.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const params = new URLSearchParams();

        Object.entries(current.params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.set(key, String(value));
          }
        });

        const query = params.toString();
        const url = query ? `/api/leagues?${query}` : `/api/leagues`;

        // ⭐ FIX: Turbopack-safe fetch
        const res = await fetch(`${location.origin}${url}`, {
          cache: "no-store",
        });
        
        if (!res.ok) throw new Error("Failed to fetch rotating league");

        const json = await res.json();

        startTransition(() => {
          setPrevLeague(league);
          setSliding(true);
        });

        setTimeout(() => {
          startTransition(() => {
            setLeague(json.items ?? []);
            setSliding(false);
          });
        }, 10);
      } catch (err) {
        console.warn("LeagueCarousel rotating fetch failed:", err);
      }
    };

    load();
  }, [index]);

  // Filter table
  const [role, setRole] = useState("");
  const [gender, setGender] = useState("");
  const [placeType, setPlaceType] = useState("");
  const [placeValue, setPlaceValue] = useState("");
  const [filterItems, setFilterItems] = useState<LeagueTeam[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const params = new URLSearchParams();

        if (role) params.set("role", role);
        if (gender) params.set("gender_id", gender);
        if (placeType && placeValue) params.set(placeType, placeValue);

        const query = params.toString();
        const url = query ? `/api/leagues?${query}` : "/api/leagues";

        // ⭐ FIX: Turbopack-safe fetch
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch filtered leagues");

        const json = await res.json();

        startTransition(() => setFilterItems(json.items ?? []));
      } catch (err) {
        console.warn("LeagueCarousel filter fetch failed:", err);
      }
    };

    load();
  }, [role, gender, placeType, placeValue]);

  return (
    <div className="space-y-10 max-w-5xl mx-auto py-10">
      {/* Static top table */}
      <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 rounded-xl p-6 shadow-md">
        <h2 className="text-3xl text-neutral-700 font-bold mb-2">
          Fanball League One
        </h2>
        <h3 className="text-lg text-neutral-600 mb-4">League Leaders</h3>

        <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-gradient-to-b from-white/70 to-white/40 backdrop-blur-sm shadow-md">
          {(fanTeams.length > 0
            ? fanTeams
            : [{ id: "0", name: "—", lp_total: "—" as any }]).map(
            (team, index) => (
              <div
                key={team.id}
                className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-neutral-100/60 odd:bg-white even:bg-neutral-50/60"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 text-white text-sm font-bold">
                    {index + 1}
                  </span>

                  <span className="text-neutral-800 font-semibold tracking-tight">
                    {team.name}
                  </span>
                </div>

                <span className="px-3 py-1 rounded-full text-sm font-medium bg-neutral-800 text-white shadow-sm">
                  {team.lp_total ?? "—"} LP
                </span>
              </div>
            )
          )}
        </div>
      </div>

      {/* Rotating carousel */}
      <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 rounded-xl p-6 shadow-md">
        <h2 className="text-2xl text-neutral-700 font-bold mb-1">
          {current.title}
        </h2>
        <h3 className="text-lg text-neutral-600 mb-4">League Leaders</h3>

        <div className="relative overflow-hidden h-[260px]">
          {/* Outgoing */}
          <div
            className={`absolute inset-0 transition-transform duration-500 ease-out ${
              sliding ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-gradient-to-b from-white/70 to-white/40 backdrop-blur-sm shadow-md">
              {(prevLeague.length > 0
                ? prevLeague
                : [{ id: "0", name: "—", xp_total: 0 }]).map(
                (item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-neutral-100/60 odd:bg-white even:bg-neutral-50/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 text-white text-sm font-bold">
                        {index + 1}
                      </span>

                      <span className="text-neutral-800 font-semibold tracking-tight">
                        {item.name}
                      </span>
                    </div>

                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-neutral-800 text-white shadow-sm">
                      {item.xp_total ?? "—"} XP
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Incoming */}
          <div
            className={`absolute inset-0 transition-transform duration-500 ease-out ${
              sliding ? "translate-x-full" : "translate-x-0"
            }`}
          >
            <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-gradient-to-b from-white/70 to-white/40 backdrop-blur-sm shadow-md">
              {(league.length > 0
                ? league
                : [{ id: "0", name: "—", xp_total: 0 }]).map(
                (item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-neutral-100/60 odd:bg-white even:bg-neutral-50/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 text-white text-sm font-bold">
                        {index + 1}
                      </span>

                      <span className="text-neutral-800 font-semibold tracking-tight">
                        {item.name}
                      </span>
                    </div>

                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-neutral-800 text-white shadow-sm">
                      {item.xp_total ?? "—"} XP
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filterable table */}
      <div className="bg-white/80 backdrop-blur-sm border border-neutral-200 rounded-xl p-6 shadow-md space-y-6">
        <h2 className="text-2xl text-neutral-700 font-bold">
          Search League Tables
        </h2>

        <div className="flex flex-wrap gap-4">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="p-2 border rounded flex-1 min-w-[150px]"
          >
            <option value="">Role</option>
            <option value="fan">Fans</option>
            <option value="creator">Creators</option>
            <option value="business">Businesses</option>
          </select>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="p-2 border rounded flex-1 min-w-[150px]"
          >
            <option value="">Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          <select
            value={placeType}
            onChange={(e) => setPlaceType(e.target.value)}
            className="p-2 border rounded flex-1 min-w-[150px]"
          >
            <option value="">Place Type</option>
            <option value="town_city">Town</option>
            <option value="county">County</option>
            <option value="region">Region</option>
          </select>

          <input
            value={placeValue}
            onChange={(e) => setPlaceValue(e.target.value)}
            placeholder="Enter place…"
            className="p-2 border rounded flex-1 min-w-[150px]"
          />
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-gradient-to-b from-white/70 to-white/40 backdrop-blur-sm shadow-md">
          {(filterItems.length > 0
            ? filterItems
            : [
                {
                  id: "0",
                  name: "—",
                  xp_total: 0,
                  lp_total: "—" as any,
                },
              ]).map((item, index) => (
            <div
              key={item.id}
              className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-neutral-100/60 odd:bg-white even:bg-neutral-50/60"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 flex items-center justify-center rounded-full bg-neutral-800 text-white text-sm font-bold">
                  {index + 1}
                </span>

                <span className="text-neutral-800 font-semibold tracking-tight">
                  {item.name}
                </span>
              </div>

              <span className="px-3 py-1 rounded-full text-sm font-medium bg-neutral-800 text-white shadow-sm">
                {item.lp_total
                  ? `${item.lp_total} LP`
                  : item.xp_total
                  ? `${item.xp_total} XP`
                  : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
