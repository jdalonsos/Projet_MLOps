// src/commun/infrastructure/geocoder.ts
// Géocodage d'adresse via Nominatim (OpenStreetMap) — gratuit, sans clé API
// Limite : 1 req/s — utiliser uniquement à la création d'un trajet ou par recherche

export interface Coordonnees {
  lat: number;
  lng: number;
}

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";

export async function geocoderAdresse(adresse: string): Promise<Coordonnees | null> {
  try {
    const url = `${NOMINATIM_BASE}?q=${encodeURIComponent(adresse)}&format=json&limit=1&countrycodes=fr`;
    const res = await fetch(url, {
      headers: { "User-Agent": "TRUCKMI/1.0 (marketplace-transport-collaboratif)" },
      next: { revalidate: 86_400 }, // cache 24h côté Next.js
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ lat: string; lon: string }>;
    if (!data.length) return null;
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  } catch {
    return null;
  }
}
