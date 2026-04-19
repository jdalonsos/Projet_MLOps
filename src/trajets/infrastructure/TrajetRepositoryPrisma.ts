// src/trajets/infrastructure/TrajetRepositoryPrisma.ts
// Implémentation Prisma de TrajetRepository — seule couche qui connaît Prisma

import { prisma } from "@/commun/infrastructure/prisma";
import type { NouveauTrajet, TrajetDetail, TrajetResume, TrajetResultat } from "@/trajets/domain/Trajet";
import type {
  TrajetRepository,
  VehiculeTransporteur,
  ParametresRecherche,
} from "@/trajets/domain/TrajetRepository";

export class TrajetRepositoryPrisma implements TrajetRepository {
  async sauvegarder(trajet: NouveauTrajet): Promise<string> {
    const created = await prisma.trip.create({
      data: {
        cityFrom: trajet.villeDepart,
        cityTo: trajet.villeArrivee,
        adresseDepart: trajet.adresseDepart,
        adresseArrivee: trajet.adresseArrivee,
        latDepart: trajet.latDepart,
        lngDepart: trajet.lngDepart,
        date: trajet.date,
        availableKg: trajet.capaciteKg,
        availableM3: trajet.capaciteM3,
        priceEuros: trajet.prixEuros,
        description: trajet.description,
        carrierId: trajet.transporteurId,
        vehicleId: trajet.vehiculeId,
        status: "OPEN",
      },
    });
    return created.id;
  }

  async vehiculesParTransporteur(transporteurId: string): Promise<VehiculeTransporteur[]> {
    const vehicules = await prisma.vehicle.findMany({
      where: { ownerId: transporteurId },
      select: { id: true, brand: true, model: true, type: true },
    });
    return vehicules.map((v) => ({
      id: v.id,
      marque: v.brand,
      modele: v.model,
      type: v.type,
    }));
  }

  async rechercherCompatibles(params: ParametresRecherche): Promise<TrajetResultat[]> {
    const trips = await prisma.trip.findMany({
      where: {
        status: "OPEN",
        date: { gte: params.dateMin ?? new Date() }, // jamais de trajets passés
        cityFrom: { contains: params.villeDepart, mode: "insensitive" },
        cityTo: { contains: params.villeArrivee, mode: "insensitive" },
        ...(params.poidsMinKg ? { availableKg: { gte: params.poidsMinKg } } : {}),
        ...(params.volumeMinM3 ? { availableM3: { gte: params.volumeMinM3 } } : {}),
      },
      select: {
        id: true,
        cityFrom: true,
        cityTo: true,
        adresseDepart: true,
        adresseArrivee: true,
        latDepart: true,
        lngDepart: true,
        date: true,
        availableKg: true,
        availableM3: true,
        priceEuros: true,
        description: true,
        carrierId: true,
        carrier: { select: { firstName: true, lastName: true } },
      },
      orderBy: { date: "asc" },
    });

    if (trips.length === 0) return [];

    // Batch fetch des notes moyennes pour tous les transporteurs en une seule requête
    const carrierIds = [...new Set(trips.map((t) => t.carrierId))];
    const notesGroupees = await prisma.review.groupBy({
      by: ["targetId"],
      where: { targetId: { in: carrierIds } },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const notesParTransporteur = new Map(
      notesGroupees.map((n) => [
        n.targetId,
        { noteMoyenne: n._avg.rating, nombreAvis: n._count.rating },
      ]),
    );

    return trips.map((trip) => {
      const notes = notesParTransporteur.get(trip.carrierId);
      return {
        id: trip.id,
        villeDepart: trip.cityFrom,
        villeArrivee: trip.cityTo,
        adresseDepart: trip.adresseDepart ?? undefined,
        adresseArrivee: trip.adresseArrivee ?? undefined,
        latDepart: trip.latDepart ?? undefined,
        lngDepart: trip.lngDepart ?? undefined,
        date: trip.date,
        capaciteKg: trip.availableKg,
        capaciteM3: trip.availableM3,
        prixEuros: trip.priceEuros,
        description: trip.description ?? undefined,
        transporteur: {
          prenom: trip.carrier.firstName,
          nom: trip.carrier.lastName,
          noteMoyenne: notes?.noteMoyenne ?? null,
          nombreAvis: notes?.nombreAvis ?? 0,
        },
      };
    });
  }

  async listerParTransporteur(transporteurId: string): Promise<TrajetResume[]> {
    const trips = await prisma.trip.findMany({
      where: { carrierId: transporteurId },
      select: {
        id: true,
        cityFrom: true,
        cityTo: true,
        date: true,
        availableKg: true,
        priceEuros: true,
        status: true,
      },
      orderBy: { date: "desc" },
    });

    return trips.map((t) => ({
      id: t.id,
      villeDepart: t.cityFrom,
      villeArrivee: t.cityTo,
      date: t.date,
      capaciteKg: t.availableKg,
      prixEuros: t.priceEuros,
      statut: t.status as TrajetResume["statut"],
    }));
  }

  async trouverDetail(id: string, transporteurId: string): Promise<TrajetDetail | null> {
    const trip = await prisma.trip.findUnique({
      where: { id, carrierId: transporteurId },
      select: {
        id: true,
        cityFrom: true,
        cityTo: true,
        adresseDepart: true,
        adresseArrivee: true,
        date: true,
        availableKg: true,
        availableM3: true,
        priceEuros: true,
        description: true,
        status: true,
        vehicle: { select: { brand: true, model: true, type: true } },
        bookings: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            shipmentRequest: {
              select: {
                weightKg: true,
                sender: { select: { firstName: true, lastName: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!trip) return null;

    return {
      id: trip.id,
      villeDepart: trip.cityFrom,
      villeArrivee: trip.cityTo,
      adresseDepart: trip.adresseDepart ?? undefined,
      adresseArrivee: trip.adresseArrivee ?? undefined,
      date: trip.date,
      capaciteKg: trip.availableKg,
      capaciteM3: trip.availableM3,
      prixEuros: trip.priceEuros,
      description: trip.description ?? undefined,
      statut: trip.status as TrajetDetail["statut"],
      vehicule: {
        marque: trip.vehicle.brand,
        modele: trip.vehicle.model,
        type: trip.vehicle.type,
      },
      reservations: trip.bookings.map((b) => ({
        id: b.id,
        statut: b.status,
        poidsKg: b.shipmentRequest.weightKg,
        expediteurPrenom: b.shipmentRequest.sender.firstName,
        expediteurNom: b.shipmentRequest.sender.lastName,
        createdAt: b.createdAt,
      })),
    };
  }
}
