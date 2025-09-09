import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { text } = await req.json();

  try {
    const res = await fetch("http://91.108.110.150:5678/webhook/898a70b3-bb06-4908-8387-9f6e607babc3", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    // Treat as text
    const replyText = await res.text();

    return NextResponse.json({ reply: replyText });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
