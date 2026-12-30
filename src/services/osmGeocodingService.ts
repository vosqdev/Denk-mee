import type { User } from 'firebase/auth';

export interface OsmGeocodeResult {
  latitude: number;
  longitude: number;
  label: string;
  shortAddress: string;
  municipality: string;
  neighborhood: string;
}

export async function searchOsmLocation(
  query: string,
  user: User
): Promise<OsmGeocodeResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const idToken = await user.getIdToken();
  const params = new URLSearchParams({ q: trimmed });
  const response = await fetch(`/api/osm/search?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = (await response.json().catch(() => ({}))) as {
    results?: OsmGeocodeResult[];
    error?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.error || 'Adres opzoeken op OpenStreetMap is niet gelukt.'
    );
  }

  return Array.isArray(data.results) ? data.results : [];
}

export async function reverseOsmLocation(
  latitude: number,
  longitude: number,
  user: User
): Promise<OsmGeocodeResult> {
  const idToken = await user.getIdToken();
  const params = new URLSearchParams({
    lat: latitude.toFixed(5),
    lon: longitude.toFixed(5),
  });
  const response = await fetch(`/api/osm/reverse?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = (await response.json().catch(() => ({}))) as Partial<
    OsmGeocodeResult & { error?: string }
  >;

  if (!response.ok) {
    throw new Error(
      data.error || 'Adres ophalen bij deze locatie is niet gelukt.'
    );
  }

  return {
    latitude: data.latitude ?? Number(latitude.toFixed(5)),
    longitude: data.longitude ?? Number(longitude.toFixed(5)),
    label: data.label ?? '',
    shortAddress: data.shortAddress ?? '',
    municipality: data.municipality ?? '',
    neighborhood: data.neighborhood ?? '',
  };
}
