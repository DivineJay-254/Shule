import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  if (!supabase) {
    return NextResponse.json(
      { connected: false, message: "Missing Supabase URL or publishable key in apps/web/.env.local." },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("profiles").select("id").limit(1);

  if (error) {
    return NextResponse.json(
      { connected: false, message: error.message, hint: "Check that the Shule SQL migration has been run and the project credentials are correct." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    connected: true,
    message: "Shule can reach the Supabase project and the profiles table is available.",
    note: "No learner records are exposed by this connection check."
  });
}
