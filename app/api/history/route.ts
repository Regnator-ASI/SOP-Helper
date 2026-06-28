import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!sessionId) return NextResponse.json({ history: [] });

  const res = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/feedback_history?session_id=eq.${sessionId}&order=created_at.desc&limit=10`,
    {
      headers: {
        apikey: process.env.SUPABASE_ANON_KEY || "",
        Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
      },
    }
  );
  const data = await res.json();
  return NextResponse.json({ history: data });
}