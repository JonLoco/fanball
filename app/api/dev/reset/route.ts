import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/server/supabase-server";
import { supabaseAdmin } from "@/app/_lib/supabase-admin";

export async function POST() {
  const supabase = supabaseServer;

  // 1. Get current user
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "No active session" }, { status: 400 });
  }

  const userId = user.id;

  // 2. Sign out (clears cookies)
  await supabase.auth.signOut();

  // 3. Delete from accounts (cascade handles children)
  await supabase.from("accounts").delete().eq("id", userId);

  // 4. Delete from auth.users using service role
  await supabaseAdmin.auth.admin.deleteUser(userId);

  return NextResponse.json({ success: true });
}
