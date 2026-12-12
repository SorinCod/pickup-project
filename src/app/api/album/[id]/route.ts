import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // ID-urile Deezer sunt doar cifre; orice altceva e respins.
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "ID invalid" }, { status: 400 });
  }

  try {
    const raspuns = await fetch(`https://api.deezer.com/album/${id}`);
    if (!raspuns.ok) {
      return NextResponse.json({ error: "Deezer nu a răspuns" }, { status: 502 });
    }

    const rezultat = await raspuns.json();
    return NextResponse.json(rezultat);
  } catch {
    return NextResponse.json({ error: "Deezer nu a răspuns" }, { status: 502 });
  }
}