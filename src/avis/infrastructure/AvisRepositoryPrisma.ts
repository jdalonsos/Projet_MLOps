// src/avis/infrastructure/AvisRepositoryPrisma.ts
// Implémentation Prisma de AvisRepository

import type { NouvelAvis, AvisResultat, ConditionsAvis } from "@/avis/domain/Avis";
import type { AvisRepository, ContexteNotificationAvis } from "@/avis/domain/AvisRepository";
import { prisma } from "@/commun/infrastructure/prisma";

export class AvisRepositoryPrisma implements AvisRepository {
  async verifierConditions(
    bookingId: string,
    auteurId: string,
    cibleId: string,
  ): Promise<ConditionsAvis | null> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: {
        status: true,
        trip: { select: { carrierId: true } },
        shipmentRequest: { select: { senderId: true } },
      },
    });

    if (!booking) return null;

    const { carrierId } = booking.trip;
    const { senderId } = booking.shipmentRequest;
    const participantIds = [carrierId, senderId];

    return {
      estDelivered: booking.status === "DELIVERED",
      estParticipant: participantIds.includes(auteurId),
      cibleValide: participantIds.includes(cibleId) && cibleId !== auteurId,
    };
  }

  async sauvegarder(avis: NouvelAvis): Promise<string> {
    const created = await prisma.review.create({
      data: {
        bookingId: avis.bookingId,
        authorId: avis.auteurId,
        targetId: avis.cibleId,
        rating: avis.note,
        comment: avis.commentaire ?? null,
      },
    });
    return created.id;
  }

  async trouverContexteNotification(
    bookingId: string,
    auteurId: string,
    cibleId: string,
  ): Promise<ContexteNotificationAvis | null> {
    const [booking, auteur, cible] = await Promise.all([
      prisma.booking.findUnique({
        where: { id: bookingId },
        select: { trip: { select: { cityFrom: true, cityTo: true } } },
      }),
      prisma.user.findUnique({
        where: { id: auteurId },
        select: { firstName: true, lastName: true },
      }),
      prisma.user.findUnique({
        where: { id: cibleId },
        select: { email: true, firstName: true },
      }),
    ]);
    if (!booking || !auteur || !cible) return null;
    return {
      cibleEmail: cible.email,
      ciblePrenom: cible.firstName,
      auteurPrenom: auteur.firstName,
      auteurNom: auteur.lastName,
      villeDepart: booking.trip.cityFrom,
      villeArrivee: booking.trip.cityTo,
    };
  }

  async listerParCible(cibleId: string): Promise<AvisResultat[]> {
    const avis = await prisma.review.findMany({
      where: { targetId: cibleId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        author: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    return avis.map((a) => ({
      id: a.id,
      note: a.rating,
      commentaire: a.comment,
      createdAt: a.createdAt,
      auteur: {
        id: a.author.id,
        prenom: a.author.firstName,
        nom: a.author.lastName,
      },
    }));
  }
}
