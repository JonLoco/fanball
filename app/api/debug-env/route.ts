export async function GET() {
    return Response.json({
      url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "MISSING",
      service_role: process.env.SUPABASE_SERVICE_ROLE_KEY ? "SET" : "MISSING"
    });
  }
  