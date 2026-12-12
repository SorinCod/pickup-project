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

type DeezerAlbumDetaliat = DeezerAlbum & {
  release_date?: string;
  genres?: { data?: { name: string }[] };
  tracks?: { data?: DeezerPiesa[] };
};

type DeezerPiesa = {
  id: number;
  title: string;
  duration: number; // în secunde
  preview: string;
  artist?: { name: string };
};

// O piesă din tracklist, în forma folosită de interfață.
export type Piesa = {
  id: string;
  titlu: string;
  artist: string;
  durata: number; // în secunde
  arePreview: boolean;
};

// Cache: fiecare album se cere de la server o singură dată.
// Ținem Promise-ul (nu rezultatul), ca două cereri simultane pentru
// același album să aștepte același răspuns în loc să facă două fetch-uri.
const cacheAlbume = new Map<string, Promise<DeezerAlbumDetaliat | null>>();

function preiaAlbumBrut(id: string): Promise<DeezerAlbumDetaliat | null> {
  const dinCache = cacheAlbume.get(id);
  if (dinCache) return dinCache;

  const cerere = fetch(`/api/album/${id}`)
    .then(async (raspuns) => {
      if (!raspuns.ok) return null;
      const rezultat: DeezerAlbumDetaliat = await raspuns.json();
      return rezultat.id ? rezultat : null;
    })
    .catch(() => null);

  // Dacă cererea a eșuat, o scoatem din cache ca să se poată reîncerca.
  cerere.then((rezultat) => {
    if (!rezultat) cacheAlbume.delete(id);
  });

  cacheAlbume.set(id, cerere);
  return cerere;
}

// Aruncă eroare dacă cererea eșuează, ca interfața să poată deosebi
// „nu s-a găsit nimic” (listă goală) de „ceva n-a mers” (eroare).
export async function cautaAlbume(query: string): Promise<Album[]> {
  if (!query.trim()) return [];

  const raspuns = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  if (!raspuns.ok) throw new Error("Căutarea a eșuat");
  const rezultat = await raspuns.json();

  const items: DeezerAlbum[] = rezultat.data ?? [];

  return items.map((item) => ({
    id: String(item.id),
    titlu: item.title,
    artist: item.artist.name,
    coverUrl: item.cover_medium,
  }));
}

export async function preiaAlbumDupaId(id: string): Promise<Album | null> {
  const rezultat = await preiaAlbumBrut(id);
  if (!rezultat) return null;

  return {
    id: String(rezultat.id),
    titlu: rezultat.title,
    artist: rezultat.artist.name,
    coverUrl: rezultat.cover_medium,
  };
}

export async function preiaPreviewAlbum(albumId: string): Promise<string | null> {
  const rezultat = await preiaAlbumBrut(albumId);
  if (!rezultat) return null;

  const piese = rezultat.tracks?.data ?? [];
  const piesaCuPreview = piese.find((p) => p.preview);

  return piesaCuPreview ? piesaCuPreview.preview : null;
}

export async function preiaDetaliiAlbum(
  id: string
): Promise<{ an: string; gen: string } | null> {
  const rezultat = await preiaAlbumBrut(id);
  if (!rezultat) return null;

  const an = rezultat.release_date ? rezultat.release_date.split("-")[0] : "an necunoscut";
  const gen = rezultat.genres?.data?.[0]?.name ?? "gen necunoscut";

  return { an, gen };
}

// Tracklist-ul vine în același răspuns ca restul albumului (deci din cache, fără cerere nouă).
export async function preiaPieseAlbum(id: string): Promise<Piesa[] | null> {
  const rezultat = await preiaAlbumBrut(id);
  if (!rezultat) return null;

  return (rezultat.tracks?.data ?? []).map((p) => ({
    id: String(p.id),
    titlu: p.title,
    artist: p.artist?.name ?? rezultat.artist.name,
    durata: p.duration ?? 0,
    arePreview: !!p.preview,
  }));
}