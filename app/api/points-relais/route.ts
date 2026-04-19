// app/api/points-relais/route.ts
// GET /api/points-relais?q=Paris          — recherche par ville ou code postal (max 20)
// GET /api/points-relais?lat=48.8&lng=2.3 — 5 relais les plus proches des coordonnées
// Accessible sans authentification (données publiques La Poste)

import { NextResponse } from "next/server";

import { PointRelaisRepositoryPrisma } from "@/points-relais/infrastructure/PointRelaisRepositoryPrisma";
import { RechercherPointsRelais } from "@/points-relais/usecases/RechercherPointsRelais";
import { TrouverPointsRelaisProches } from "@/points-relais/usecases/TrouverPointsRelaisProches";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const repo = new PointRelaisRepositoryPrisma();

    // Mode coordonnées GPS → 5 relais les plus proches
    const latStr = searchParams.get("lat");
    const lngStr = searchParams.get("lng");
    if (latStr && lngStr) {
      const lat = parseFloat(latStr);
      const lng = parseFloat(lngStr);
      if (isNaN(lat) || isNaN(lng)) {
        return NextResponse.json({ error: "Coordonnées invalides" }, { status: 400 });
      }
      const useCase = new TrouverPointsRelaisProches(repo);
      const pointsRelais = await useCase.executer(lat, lng, 5);
      return NextResponse.json({ pointsRelais });
    }

    // Mode texte → recherche par ville ou CP
    const q = searchParams.get("q") ?? "";
    if (q.trim().length < 2) {
      return NextResponse.json({ pointsRelais: [] });
    }
    const useCase = new RechercherPointsRelais(repo);
    const pointsRelais = await useCase.executer({ q });
    return NextResponse.json({ pointsRelais });
  } catch (error) {
    console.error("[GET /api/points-relais]", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
