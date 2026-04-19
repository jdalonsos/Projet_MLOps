// src/utilisateurs/infrastructure/VehiculeRepositoryPrisma.ts
// Implémentation Prisma de VehiculeRepository

import { prisma } from "@/commun/infrastructure/prisma";
import type { NouveauVehicule, Vehicule } from "@/utilisateurs/domain/Vehicule";
import type { CapacitesVehicule, VehiculeRepository } from "@/utilisateurs/domain/VehiculeRepository";

export class VehiculeRepositoryPrisma implements VehiculeRepository {
  async sauvegarder(vehicule: NouveauVehicule): Promise<string> {
    const created = await prisma.vehicle.create({
      data: {
        type: vehicule.type,
        brand: vehicule.marque,
        model: vehicule.modele,
        licensePlate: vehicule.immatriculation,
        maxWeightKg: vehicule.poidsMaxKg,
        maxVolumeM3: vehicule.volumeMaxM3,
        ownerId: vehicule.proprietaireId,
      },
    });
    return created.id;
  }

  async listerParProprietaire(proprietaireId: string): Promise<Vehicule[]> {
    const vehicules = await prisma.vehicle.findMany({
      where: { ownerId: proprietaireId },
      select: {
        id: true,
        type: true,
        brand: true,
        model: true,
        licensePlate: true,
        maxWeightKg: true,
        maxVolumeM3: true,
        ownerId: true,
        createdAt: true,
      },
    });

    return vehicules.map((v) => ({
      id: v.id,
      type: v.type,
      marque: v.brand,
      modele: v.model,
      immatriculation: v.licensePlate,
      poidsMaxKg: v.maxWeightKg,
      volumeMaxM3: v.maxVolumeM3,
      proprietaireId: v.ownerId,
      createdAt: v.createdAt,
    }));
  }

  async obtenirCapacites(vehiculeId: string, proprietaireId: string): Promise<CapacitesVehicule | null> {
    const vehicule = await prisma.vehicle.findFirst({
      where: { id: vehiculeId, ownerId: proprietaireId },
      select: { maxWeightKg: true, maxVolumeM3: true },
    });
    if (!vehicule) return null;
    return {
      capaciteKgMax: vehicule.maxWeightKg,
      capaciteM3Max: vehicule.maxVolumeM3,
    };
  }
}
