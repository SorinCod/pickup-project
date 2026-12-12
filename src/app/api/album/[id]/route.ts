import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const raspuns = await fetch(`https://api.deezer.com/album/${id}`);
  const rezultat = await raspuns.json();

  return NextResponse.json(rezultat);
}