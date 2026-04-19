// src/messagerie/infrastructure/MessageRepositoryPrisma.ts
// Implémentation Prisma de MessageRepository

import { prisma } from "@/commun/infrastructure/prisma";
import type { NouveauMessage, MessageResultat, AccesBooking } from "@/messagerie/domain/Message";
import type {
  MessageRepository,
  ContexteNotificationMessage,
} from "@/messagerie/domain/MessageRepository";

export class MessageRepositoryPrisma implements MessageRepository {
  async verifierAcces(bookingId: string, userId: string): Promise<AccesBooking | null> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: {
        status: true,
        trip: { select: { carrierId: true } },
        shipmentRequest: { select: { senderId: true } },
      },
    });
    if (!booking) return null;

    const estParticipant =
      booking.trip.carrierId === userId || booking.shipmentRequest.senderId === userId;

    return { estParticipant, statut: booking.status };
  }

  async envoyer(message: NouveauMessage): Promise<string> {
    const created = await prisma.message.create({
      data: {
        content: message.contenu,
        bookingId: message.bookingId,
        authorId: message.auteurId,
      },
    });
    return created.id;
  }

  async trouverContexteNotification(
    bookingId: string,
    auteurId: string,
  ): Promise<ContexteNotificationMessage | null> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: {
        trip: {
          select: {
            cityFrom: true,
            cityTo: true,
            carrier: { select: { id: true, email: true, firstName: true, lastName: true } },
          },
        },
        shipmentRequest: {
          select: {
            sender: { select: { id: true, email: true, firstName: true, lastName: true } },
          },
        },
      },
    });
    if (!booking) return null;

    const carrier = booking.trip.carrier;
    const sender = booking.shipmentRequest.sender;

    // L'auteur est soit le transporteur, soit l'expéditeur
    const auteurEstTransporteur = carrier.id === auteurId;
    const auteur = auteurEstTransporteur ? carrier : sender;
    const destinataire = auteurEstTransporteur ? sender : carrier;

    return {
      destinataireEmail: destinataire.email,
      destinatairePrenom: destinataire.firstName,
      auteurPrenom: auteur.firstName,
      auteurNom: auteur.lastName,
      villeDepart: booking.trip.cityFrom,
      villeArrivee: booking.trip.cityTo,
    };
  }

  async listerParReservation(bookingId: string): Promise<MessageResultat[]> {
    const messages = await prisma.message.findMany({
      where: { bookingId },
      orderBy: { createdAt: "asc" },
      select: { id: true, content: true, createdAt: true, authorId: true },
    });

    if (messages.length === 0) return [];

    // Batch fetch des auteurs — authorId sans FK Prisma, requête manuelle
    const auteurIds = [...new Set(messages.map((m) => m.authorId))];
    const auteurs = await prisma.user.findMany({
      where: { id: { in: auteurIds } },
      select: { id: true, firstName: true, lastName: true },
    });
    const auteursMap = new Map(auteurs.map((a) => [a.id, a]));

    return messages.map((m) => {
      const auteur = auteursMap.get(m.authorId);
      return {
        id: m.id,
        contenu: m.content,
        createdAt: m.createdAt,
        auteur: {
          id: m.authorId,
          prenom: auteur?.firstName ?? "Inconnu",
          nom: auteur?.lastName ?? "",
        },
      };
    });
  }
}
