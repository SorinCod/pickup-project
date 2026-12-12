export type Album = {
  id: string;
  titlu: string;
  artist: string;
  coverUrl: string;
};

type DeezerAlbum = {
  id: number;
  title: string;
  cover_medium: string;
  artist: { name: string };
};

export async function cautaAlbume(query: string): Promise<Album[]> {
  if (!query.trim()) return [];

  const raspuns = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  const rezultat = await raspuns.json();

  const items: DeezerAlbum[] = rezultat.data ?? [];

  return items.map((item) => ({
    id: String(item.id),
    titlu: item.title,
    artist: item.artist.name,
    coverUrl: item.cover_medium,
  }));
}

export async function preiaPreviewAlbum(albumId: string): Promise<string | null> {
  const raspuns = await fetch(`/api/album/${albumId}`);
  const rezultat = await raspuns.json();

  const piese: { preview: string }[] = rezultat.tracks?.data ?? [];
  const piesaCuPreview = piese.find((p) => p.preview);

  return piesaCuPreview ? piesaCuPreview.preview : null;
}

type DeezerAlbumDetaliat = {
  id: number;
  title: string;
  cover_medium: string;
  artist: { name: string };
};

export async function preiaAlbumDupaId(id: string): Promise<Album | null> {
  const raspuns = await fetch(`/api/album/${id}`);
  const rezultat: DeezerAlbumDetaliat = await raspuns.json();

  if (!rezultat.id) return null;

  return {
    id: String(rezultat.id),
    titlu: rezultat.title,
    artist: rezultat.artist.name,
    coverUrl: rezultat.cover_medium,
  };
}

export async function preiaDetaliiAlbum(
  id: string
): Promise<{ an: string; gen: string } | null> {
  const raspuns = await fetch(`/api/album/${id}`);
  const rezultat = await raspuns.json();

  if (!rezultat.id) return null;

  const an = rezultat.release_date ? rezultat.release_date.split("-")[0] : "an necunoscut";
  const gen = rezultat.genres?.data?.[0]?.name ?? "gen necunoscut";

  return { an, gen };
}