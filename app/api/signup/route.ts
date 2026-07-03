// @ts-nocheck
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function POST(request: Request) {
  const body = await request.json();
  const {
    full_name,
    nickname,
    email,
    phone,
    role,
    gender_id,
    fav_team
  } = body;

  if (!email) {
    return Response.json({ error: "Email is required" }, { status: 400 });
  }

  // Normalise phone
  let normalisedPhone = phone?.trim() || null;
  if (normalisedPhone && normalisedPhone.startsWith("07")) {
    normalisedPhone = "+44" + normalisedPhone.slice(1);
  }

  // Normalise fav team
  let team = Array.isArray(fav_team) ? fav_team[0] : fav_team;
  if (typeof team !== "string") team = "";
  const favTeamArray = [team];

  const cookieStore = cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          cookieStore.set({ name, value, ...options });
        },
        getAll() {
          return cookieStore.getAll().map((c) => ({
            name: c.name,
            value: c.value,
          }));
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set({ name, value, ...options });
          });
        },
      },
    }
  );

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/magic-link/callback`,
      data: {
        full_name,
        nickname,
        phone: normalisedPhone,
        role,
        gender_id,
        fav_team: favTeamArray
      }
    }
  });

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({
    success: true,
    message: "Magic link sent — check your email to verify your account."
  });
}
