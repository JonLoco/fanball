import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export default async function Page() {
  // Turbopack: cookies() is async → must await
  const cookieStore = await cookies();

  // Wrap the async cookie store in a synchronous adapter
  const cookieAdapter = {
    get(name: string) {
      return cookieStore.get(name)?.value;
    },
    getAll() {
      return cookieStore.getAll();
    },
    set(name: string, value: string, options: any) {
      cookieStore.set({ name, value, ...options });
    },
    remove(name: string, options: any) {
      cookieStore.set({ name, value: "", ...options });
    },
  };

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: cookieAdapter,
    }
  );

  // 1. Get authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/signup");

  // 2. Load account
  let { data: account } = await supabase
    .from("accounts")
    .select("*")
    .eq("id", user.id)
    .single();

  // 3. Create account if missing
  if (!account) {
    const { data: newAccount, error: accountError } = await supabase
      .from("accounts")
      .insert({
        id: user.id,
        full_name: user.user_metadata.full_name,
        nickname: user.user_metadata.nickname,
        phone: user.user_metadata.phone,
        role: user.user_metadata.role,
        gender_id: user.user_metadata.gender_id,
        fav_team: user.user_metadata.fav_team,
      })
      .select()
      .single();

    if (accountError) {
      console.error("Account creation failed:", accountError);
      redirect("/signup");
    }

    account = newAccount;
  }

  // 4. Load membership
  let { data: membership } = await supabase
    .from("team_members")
    .select("team_id")
    .eq("user_id", user.id)
    .single();

  // 5. Create membership if missing
  if (!membership) {
    // Convert favourite team NAME → UUID
    const favTeamName = account.fav_team?.[0];

    const { data: favTeamRow, error: favTeamError } = await supabase
      .from("teams")
      .select("id")
      .eq("name", favTeamName)
      .single();

    if (favTeamError || !favTeamRow) {
      console.error("Favourite team lookup failed:", favTeamError);
      redirect("/teams/select");
    }

    const favTeamId = favTeamRow.id;

    const { data: newMembership, error: membershipError } = await supabase
      .from("team_members")
      .insert({
        user_id: user.id,
        team_id: favTeamId, // UUID now correct
      })
      .select()
      .single();

    if (membershipError) {
      console.error("Team membership creation failed:", membershipError);
      redirect("/teams/select");
    }

    membership = newMembership;
  }

  // ⭐ TS narrowing: membership is now guaranteed non-null
  const teamId = membership!.team_id;

  // 6. Load team
  const { data: team } = await supabase
    .from("teams")
    .select("*")
    .eq("id", teamId)
    .single();

  if (!team) redirect("/teams/select");

  const ClientDashboard =
    (await import("@/app/components/dashboard/ClientDashboard")).default;

  return <ClientDashboard user={user} account={account} team={team} />;
}
