// @ts-nocheck
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { redirect } from "next/navigation";

export default async function Page() {
  const cookieStore = await cookies(); // ⭐ FIXED

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        getAll() {
          return cookieStore.getAll().map((c) => ({
            name: c.name,
            value: c.value,
          }));
        },
       
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // ⭐ Restore old dashboard logic
  let { data: account } = await supabase
    .from("accounts")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!account) {
    const { data: newAccount } = await supabase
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

    account = newAccount;
  }

  let { data: membership } = await supabase
    .from("team_members")
    .select("team_id")
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    const favTeamName = account.fav_team?.[0];

    const { data: favTeamRow } = await supabase
      .from("teams")
      .select("id")
      .eq("name", favTeamName)
      .single();

    const { data: newMembership } = await supabase
      .from("team_members")
      .insert({
        user_id: user.id,
        team_id: favTeamRow.id,
      })
      .select()
      .single();

    membership = newMembership;
  }

  const teamId = membership.team_id;

  const { data: team } = await supabase
    .from("teams")
    .select("*")
    .eq("id", teamId)
    .single();

  const ClientDashboard =
    (await import("@/app/components/dashboard/ClientDashboard")).default;

  return (
    <div className="min-h-screen bg-[url('/pitch2.jpg')] bg-cover bg-center">
      <ClientDashboard user={user} account={account} team={team} />
    </div>
  );
}