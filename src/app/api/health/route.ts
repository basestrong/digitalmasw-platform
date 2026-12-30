import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    ok: true,
    aiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()),
    dbMode: isSupabaseConfigured() ? "supabase" : "local-json",
    timestamp: new Date().toISOString(),
  });
}
