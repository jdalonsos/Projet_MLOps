// src/points-relais/infrastructure/PointRelaisRepositoryPrisma.ts

import { prisma } from "@/commun/infrastructure/prisma";
import { calculerDistanceKm } from "@/commun/domain/coordonnees";
import type { PointRelaisResume } from "@/points-relais/domain/PointRelais";
import type {
  PointRelaisProche,
  PointRelaisRepository,
  RechercherPointsRelaisRequete,
} from "@/points-relais/domain/PointRelaisRepository";

const SELECT_RESUME = {
  id: true,
  nom: true,
  type: true,
  adresse: true,
  ville: true,
  codePostal: true,
  lat: true,
  lng: true,
} as const;

function mapToResume(r: {
  id: string;
  nom: string;
  type: string;
  adresse: string;
  ville: string;
  codePostal: string;
  lat: number;
  lng: number;
}): PointRelaisResume {
  return {
    id: r.id,
    nom: r.nom,
    type: r.type,
    adresse: r.adresse,
    ville: r.ville,
    codePostal: r.codePostal,
    lat: r.lat,
    lng: r.lng,
  };
}

export class PointRelaisRepositoryPrisma implements PointRelaisRepository {
  async rechercherParVilleOuCP(requete: RechercherPointsRelaisRequete): Promise<PointRelaisResume[]> {
    const q = requete.q.trim();
    const estCodePostal = /^\d+$/.test(q);

    const results = await prisma.pointRelais.findMany({
      where: estCodePostal
        ? { codePostal: { startsWith: q } }
        : { ville: { contains: q, mode: "insensitive" } },
      select: SELECT_RESUME,
      orderBy: { ville: "asc" },
      take: 20,
    });

    return results.map(mapToResume);
  }

  async trouverParId(id: string): Promise<PointRelaisResume | null> {
    const result = await prisma.pointRelais.findUnique({
      where: { id },
      select: SELECT_RESUME,
    });
    return result ? mapToResume(result) : null;
  }

  async trouverProches(lat: number, lng: number, limit: number): Promise<PointRelaisProche[]> {
    // Bounding box ~55 km (0.5° ≈ 55 km) pour pré-filtrer en DB
    const delta = 0.5;
    const candidats = await prisma.pointRelais.findMany({
      where: {
        lat: { gte: lat - delta, lte: lat + delta },
        lng: { gte: lng - delta, lte: lng + delta },
      },
      select: SELECT_RESUME,
      take: 300,
    });

    return candidats
      .map((r) => ({
        ...mapToResume(r),
        distanceKm: calculerDistanceKm(lat, lng, r.lat, r.lng),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);
  }
}
