// src/expeditions/infrastructure/ExpeditionRepositoryPrisma.ts
// Implémentation Prisma de ExpeditionRepository

import { prisma } from "@/commun/infrastructure/prisma";
import type {
  ExpeditionRepository,
  DemandeCompatible,
  ParamsMatchingTrajet,
} from "@/expeditions/domain/ExpeditionRepository";
import type {
  NouvelleDemande,
  DemandeResume,
  StatutDemande,
} from "@/expeditions/domain/ShipmentRequest";

export class ExpeditionRepositoryPrisma implements ExpeditionRepository {
  async sauvegarder(demande: NouvelleDemande): Promise<string> {
    const record = await prisma.shipmentRequest.create({
      data: {
        cityFrom: demande.villeDepart,
        cityTo: demande.villeArrivee,
        date: demande.date,
        weightKg: demande.poidsKg,
        volumeM3: demande.volumeM3,
        description: demande.description,
        senderId: demande.expediteurId,
        modeRemise: demande.modeRemise,
        pointRelaisRemiseId: demande.pointRelaisRemiseId ?? null,
        modeLivraison: demande.modeLivraison,
        pointRelaisLivraisonId: demande.pointRelaisLivraisonId ?? null,
      },
    });
    return record.id;
  }

  async trouverDemandesCompatibles(params: ParamsMatchingTrajet): Promise<DemandeCompatible[]> {
    // Limite à 50 expéditeurs pour éviter de spammer en cas de trajet très générique
    const demandes = await prisma.shipmentRequest.findMany({
      where: {
        status: "OPEN",
        cityFrom: { contains: params.villeDepart, mode: "insensitive" },
        cityTo: { contains: params.villeArrivee, mode: "insensitive" },
        weightKg: { lte: params.capaciteKg },
        OR: [{ volumeM3: null }, { volumeM3: { lte: params.capaciteM3 } }],
      },
      select: {
        sender: { select: { email: true, firstName: true } },
      },
      take: 50,
    });

    return demandes.map((d) => ({
      expediteurEmail: d.sender.email,
      expediteurPrenom: d.sender.firstName,
    }));
  }

  async listerParExpediteur(
    expediteurId: string,
    statut?: StatutDemande,
  ): Promise<DemandeResume[]> {
    const records = await prisma.shipmentRequest.findMany({
      where: {
        senderId: expediteurId,
        ...(statut ? { status: statut } : {}),
      },
      select: {
        id: true,
        cityFrom: true,
        cityTo: true,
        weightKg: true,
        volumeM3: true,
        status: true,
        date: true,
      },
      orderBy: { date: "asc" },
    });

    return records.map((r) => ({
      id: r.id,
      villeDepart: r.cityFrom,
      villeArrivee: r.cityTo,
      poidsKg: r.weightKg,
      volumeM3: r.volumeM3,
      statut: r.status as StatutDemande,
      date: r.date,
    }));
  }
}
