// app/api/adresses/route.ts
// GET /api/adresses?q=xxx — suggestions d'adresses via Nominatim (OSM)
// Accessible sans auth. Limite : 1 req/s côté Nominatim, géré par le debounce client.

import { NextResponse } from "next/server";

interface NominatimAddress {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  footway?: string;
  postcode?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  address: NominatimAddress;
}

/** Formate une adresse Nominatim en version courte : "12 Rue de Rivoli, 75004 Paris, France" */
function formaterAdresse(addr: NominatimAddress): string {
  const numero = addr.house_number ?? "";
  const rue = addr.road ?? addr.pedestrian ?? addr.footway ?? "";
  const cp = addr.postcode ?? "";
  const ville = addr.city ?? addr.town ?? addr.village ?? addr.municipality ?? "";

  const ligne1 = [numero, rue].filter(Boolean).join(" ");
  const ligne2 = [cp, ville].filter(Boolean).join(" ");

  return [ligne1, ligne2, "France"].filter(Boolean).join(", ");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";

  if (q.trim().length < 3) {
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?q=${encodeURIComponent(q)}` +
      `&format=json&limit=5&countrycodes=fr&addressdetails=1`;

    const res = await fetch(url, {
      headers: { "User-Agent": "TRUCKMI/1.0 (marketplace-transport-collaboratif)" },
      next: { revalidate: 3_600 },
    });

    if (!res.ok) return NextResponse.json({ suggestions: [] });

    const data = (await res.json()) as NominatimResult[];

    return NextResponse.json({
      suggestions: data.map((d) => ({
        label: formaterAdresse(d.address),
        lat: parseFloat(d.lat),
        lng: parseFloat(d.lon),
      })),
    });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
