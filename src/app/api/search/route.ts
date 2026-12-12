import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query) {
    return NextResponse.json({ data: [] });
  }

  const raspuns = await fetch(
    `https://api.deezer.com/search/album?q=${encodeURIComponent(query)}`
  );
  const rezultat = await raspuns.json();

  return NextResponse.json(rezultat);
}