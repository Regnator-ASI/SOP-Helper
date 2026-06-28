import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { essay, country, sessionId } = await req.json();

    if (!essay || essay.trim().length < 50) {
      return NextResponse.json(
        { error: "Please paste a longer draft (at least a few sentences)." },
        { status: 400 }
      );
    }

    const prompt = `You are an expert university admissions consultant specializing in ${country} applications. Review the following Statement of Purpose / personal essay draft. Structure your feedback exactly like this:

1. Overall impression (2-3 sentences)
2. Top 3 strengths
3. Top 3 areas to improve
4. Specific line-by-line suggestions for the weakest 2-3 sentences
5. A tightened, polished rewrite of the opening paragraph only

Be direct and specific, never generic. Here is the draft:

"""
${essay}
"""`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY || "",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(data);
      return NextResponse.json(
        { error: data.error?.message || "Gemini call failed." },
        { status: 500 }
      );
    }

    const feedback =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "No feedback returned.";

    fetch(`${process.env.SUPABASE_URL}/rest/v1/feedback_history`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: process.env.SUPABASE_ANON_KEY || "",
        Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ session_id: sessionId, country, essay, feedback }),
    }).catch((e) => console.error("Save failed:", e));

    return NextResponse.json({ feedback });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}