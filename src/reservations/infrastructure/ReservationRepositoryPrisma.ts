// src/reservations/infrastructure/ReservationRepositoryPrisma.ts
// Implémentation Prisma de ReservationRepository

import { prisma } from "@/commun/infrastructure/prisma";
import type {
  NouvelleReservation,
  InfoTrajetPourReservation,
  ReservationPourAction,
  ReservationDetail,
  ReservationResume,
  ReservationDirecteCommande,
  ResultatReservationDirecte,
  StatutReservation,
} from "@/reservations/domain/Reservation";
import type {
  ReservationRepository,
  InfoDemandeValidation,
} from "@/reservations/domain/ReservationRepository";

export class ReservationRepositoryPrisma implements ReservationRepository {
  // ── Ticket #8 ─────────────────────────────────────────────────────────────

  async trouverInfoTrajet(trajetId: string): Promise<InfoTrajetPourReservation | null> {
    const trip = await prisma.trip.findUnique({
      where: { id: trajetId },
      select: {
        id: true,
        cityFrom: true,
        cityTo: true,
        date: true,
        priceEuros: true,
        availableKg: true,
        availableM3: true,
        status: true,
        latDepart: true,
        lngDepart: true,
        carrier: { select: { id: true, email: true, firstName: true, lastName: true, reservationRapide: true } },
      },
    });
    if (!trip) return null;
    return {
      id: trip.id,
      villeDepart: trip.cityFrom,
      villeArrivee: trip.cityTo,
      date: trip.date,
      prixEuros: trip.priceEuros,
      capaciteKg: trip.availableKg,
      capaciteM3: trip.availableM3,
      statut: trip.status,
      transporteurId: trip.carrier.id,
      transporteurEmail: trip.carrier.email,
      transporteurPrenom: trip.carrier.firstName,
      transporteurNom: trip.carrier.lastName,
      transporteurReservationRapide: trip.carrier.reservationRapide,
      latDepart: trip.latDepart,
      lngDepart: trip.lngDepart,
    };
  }

  async trouverInfoDemande(demandeId: string): Promise<InfoDemandeValidation | null> {
    const demande = await prisma.shipmentRequest.findUnique({
      where: { id: demandeId },
      select: { weightKg: true, volumeM3: true, senderId: true },
    });
    if (!demande) return null;
    return {
      poidsKg: demande.weightKg,
      volumeM3: demande.volumeM3,
      expediteurId: demande.senderId,
    };
  }

  async creer(reservation: NouvelleReservation): Promise<string> {
    const booking = await prisma.booking.create({
      data: {
        tripId: reservation.trajetId,
        shipmentRequestId: reservation.demandeId,
        status: "PENDING",
      },
    });
    return booking.id;
  }

  // ── Ticket #9 ─────────────────────────────────────────────────────────────

  async trouverPourAction(id: string): Promise<ReservationPourAction | null> {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        tripId: true,
        shipmentRequestId: true,
        trip: { select: { carrierId: true } },
        shipmentRequest: { select: { senderId: true, weightKg: true, volumeM3: true } },
      },
    });
    if (!booking) return null;
    return {
      id: booking.id,
      statut: booking.status as StatutReservation,
      transporteurId: booking.trip.carrierId,
      expediteurId: booking.shipmentRequest.senderId,
      demandeId: booking.shipmentRequestId,
      trajetId: booking.tripId,
      poidsKg: booking.shipmentRequest.weightKg,
      volumeM3: booking.shipmentRequest.volumeM3,
    };
  }

  async trouverDetail(id: string): Promise<ReservationDetail | null> {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        createdAt: true,
        trip: {
          select: {
            id: true,
            cityFrom: true,
            cityTo: true,
            date: true,
            priceEuros: true,
            availableKg: true,
            carrier: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        shipmentRequest: {
          select: {
            id: true,
            cityFrom: true,
            cityTo: true,
            weightKg: true,
            sender: { select: { id: true, firstName: true, lastName: true, email: true } },
            modeRemise: true,
            pointRelaisRemise: { select: { nom: true, adresse: true, ville: true, codePostal: true } },
            modeLivraison: true,
            pointRelaisLivraison: { select: { nom: true, adresse: true, ville: true, codePostal: true } },
          },
        },
      },
    });
    if (!booking) return null;
    return {
      id: booking.id,
      statut: booking.status as StatutReservation,
      createdAt: booking.createdAt,
      trajet: {
        id: booking.trip.id,
        villeDepart: booking.trip.cityFrom,
        villeArrivee: booking.trip.cityTo,
        date: booking.trip.date,
        prixEuros: booking.trip.priceEuros,
        capaciteKg: booking.trip.availableKg,
        transporteur: {
          id: booking.trip.carrier.id,
          prenom: booking.trip.carrier.firstName,
          nom: booking.trip.carrier.lastName,
          email: booking.trip.carrier.email,
        },
      },
      demande: {
        id: booking.shipmentRequest.id,
        villeDepart: booking.shipmentRequest.cityFrom,
        villeArrivee: booking.shipmentRequest.cityTo,
        poidsKg: booking.shipmentRequest.weightKg,
        expediteur: {
          id: booking.shipmentRequest.sender.id,
          prenom: booking.shipmentRequest.sender.firstName,
          nom: booking.shipmentRequest.sender.lastName,
          email: booking.shipmentRequest.sender.email,
        },
        modeRemise: booking.shipmentRequest.modeRemise as "MAIN_PROPRE" | "POINT_RELAIS",
        pointRelaisRemise: booking.shipmentRequest.pointRelaisRemise,
        modeLivraison: booking.shipmentRequest.modeLivraison as "MAIN_PROPRE" | "POINT_RELAIS",
        pointRelaisLivraison: booking.shipmentRequest.pointRelaisLivraison,
      },
    };
  }

  async changerStatut(id: string, statut: StatutReservation): Promise<void> {
    await prisma.booking.update({ where: { id }, data: { status: statut } });
  }

  async marquerDemandeMatched(demandeId: string): Promise<void> {
    await prisma.shipmentRequest.update({ where: { id: demandeId }, data: { status: "MATCHED" } });
  }

  async accepterEtMettreAJourCapacite(
    id: string,
    demandeId: string,
    trajetId: string,
    poidsKg: number,
    volumeM3: number | null,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      // 1. Accepter la réservation
      await tx.booking.update({ where: { id }, data: { status: "ACCEPTED" } });

      // 2. Marquer la demande comme matchée
      await tx.shipmentRequest.update({ where: { id: demandeId }, data: { status: "MATCHED" } });

      // 3. Décrémenter la capacité du trajet
      const trajet = await tx.trip.update({
        where: { id: trajetId },
        data: {
          availableKg: { decrement: poidsKg },
          ...(volumeM3 !== null ? { availableM3: { decrement: volumeM3 } } : {}),
        },
        select: { availableKg: true, availableM3: true },
      });

      // 4. Passer à FULL si la capacité est épuisée
      if (trajet.availableKg <= 0 || trajet.availableM3 <= 0) {
        await tx.trip.update({ where: { id: trajetId }, data: { status: "FULL" } });
      }
    });
  }

  async refuserEtRestituerCapacite(
    id: string,
    trajetId: string,
    poidsKg: number,
    volumeM3: number | null,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      // 1. Refuser la réservation
      await tx.booking.update({ where: { id }, data: { status: "REFUSED" } });

      // 2. Restituer la capacité et repasser OPEN si le trajet était FULL
      const trajet = await tx.trip.update({
        where: { id: trajetId },
        data: {
          availableKg: { increment: poidsKg },
          ...(volumeM3 !== null ? { availableM3: { increment: volumeM3 } } : {}),
        },
        select: { status: true },
      });

      if (trajet.status === "FULL") {
        await tx.trip.update({ where: { id: trajetId }, data: { status: "OPEN" } });
      }
    });
  }

  async annulerReservation(
    id: string,
    statutActuel: StatutReservation,
    trajetId: string,
    demandeId: string,
    poidsKg: number,
    volumeM3: number | null,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      // 1. Annuler la réservation
      await tx.booking.update({ where: { id }, data: { status: "CANCELLED" } });

      if (statutActuel === "ACCEPTED") {
        // 2. Restituer la capacité du trajet
        const trajet = await tx.trip.update({
          where: { id: trajetId },
          data: {
            availableKg: { increment: poidsKg },
            ...(volumeM3 !== null ? { availableM3: { increment: volumeM3 } } : {}),
          },
          select: { status: true },
        });

        // 3. Repasser le trajet OPEN si il était FULL
        if (trajet.status === "FULL") {
          await tx.trip.update({ where: { id: trajetId }, data: { status: "OPEN" } });
        }

        // 4. Remettre la demande à OPEN (elle était MATCHED)
        await tx.shipmentRequest.update({ where: { id: demandeId }, data: { status: "OPEN" } });
      }
    });
  }

  async reserverDirectement(commande: ReservationDirecteCommande): Promise<ResultatReservationDirecte> {
    return await prisma.$transaction(async (tx) => {
      // 1. Vérifier capacité + récupérer reservationRapide du transporteur
      const trip = await tx.trip.findUnique({
        where: { id: commande.trajetId },
        select: {
          availableKg: true,
          availableM3: true,
          status: true,
          carrier: { select: { reservationRapide: true } },
        },
      });
      if (!trip || trip.status !== "OPEN") throw new Error("Trajet indisponible");
      if (trip.availableKg < commande.poidsKg) throw new Error("Capacité insuffisante");

      const autoAccepte = trip.carrier.reservationRapide;

      // 2. Créer la demande de transport
      const demande = await tx.shipmentRequest.create({
        data: {
          cityFrom: commande.villeDepart,
          cityTo: commande.villeArrivee,
          date: commande.date,
          weightKg: commande.poidsKg,
          volumeM3: commande.volumeM3 ?? null,
          description: commande.description ?? null,
          status: autoAccepte ? "MATCHED" : "OPEN",
          senderId: commande.expediteurId,
          modeRemise: commande.modeRemise,
          pointRelaisRemiseId: commande.pointRelaisRemiseId ?? null,
          modeLivraison: commande.modeLivraison,
          pointRelaisLivraisonId: commande.pointRelaisLivraisonId ?? null,
        },
      });

      // 3. Créer la réservation
      const booking = await tx.booking.create({
        data: {
          tripId: commande.trajetId,
          shipmentRequestId: demande.id,
          status: autoAccepte ? "ACCEPTED" : "PENDING",
          prixCalculeEuros: commande.prixCalculeEuros ?? null,
        },
      });

      // 4. Si auto-accepté : décrémenter la capacité du trajet
      if (autoAccepte) {
        const trajetMaj = await tx.trip.update({
          where: { id: commande.trajetId },
          data: {
            availableKg: { decrement: commande.poidsKg },
            ...(commande.volumeM3 != null ? { availableM3: { decrement: commande.volumeM3 } } : {}),
          },
          select: { availableKg: true, availableM3: true },
        });
        if (trajetMaj.availableKg <= 0 || trajetMaj.availableM3 <= 0) {
          await tx.trip.update({ where: { id: commande.trajetId }, data: { status: "FULL" } });
        }
      }

      return { reservationId: booking.id, autoAccepte };
    });
  }

  async listerParUtilisateur(userId: string): Promise<ReservationResume[]> {
    const bookings = await prisma.booking.findMany({
      where: { OR: [{ trip: { carrierId: userId } }, { shipmentRequest: { senderId: userId } }] },
      select: {
        id: true,
        status: true,
        createdAt: true,
        trip: {
          select: { cityFrom: true, cityTo: true, date: true, priceEuros: true, carrierId: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return bookings.map((b) => ({
      id: b.id,
      statut: b.status as StatutReservation,
      villeDepart: b.trip.cityFrom,
      villeArrivee: b.trip.cityTo,
      date: b.trip.date,
      prixEuros: b.trip.priceEuros,
      createdAt: b.createdAt,
      estTransporteur: b.trip.carrierId === userId,
    }));
  }

  // ── Conditions d'expédition ───────────────────────────────────────────────

  async enregistrerAcceptationConditions(
    bookingId: string,
    _expediteurId: string,
    date: Date,
  ): Promise<void> {
    await prisma.booking.update({
      where: { id: bookingId },
      data: { conditionsAccepteesLe: date },
    });
  }

  // ── Non-conformité ────────────────────────────────────────────────────────

  async refuserColisNonConforme(
    id: string,
    trajetId: string,
    demandeId: string,
    poidsKg: number,
    volumeM3: number | null,
    motifDetail?: string,
  ): Promise<{ expediteurEmail: string; expediteurPrenom: string; villeDepart: string; villeArrivee: string }> {
    return await prisma.$transaction(async (tx) => {
      // 1. Annuler la réservation avec motif NON_CONFORMITE
      await tx.booking.update({
        where: { id },
        data: {
          status: "CANCELLED",
          motifAnnulation: "NON_CONFORMITE",
          motifDetail: motifDetail ?? null,
        },
      });

      // 2. Restituer la capacité au trajet
      const trajet = await tx.trip.update({
        where: { id: trajetId },
        data: {
          availableKg: { increment: poidsKg },
          ...(volumeM3 !== null ? { availableM3: { increment: volumeM3 } } : {}),
        },
        select: { status: true, cityFrom: true, cityTo: true },
      });

      // 3. Repasser OPEN si le trajet était FULL
      if (trajet.status === "FULL") {
        await tx.trip.update({ where: { id: trajetId }, data: { status: "OPEN" } });
      }

      // 4. Remettre la demande à OPEN (elle était MATCHED)
      await tx.shipmentRequest.update({ where: { id: demandeId }, data: { status: "OPEN" } });

      // 5. Récupérer les infos expéditeur pour la notification (dans la transaction)
      const demande = await tx.shipmentRequest.findUnique({
        where: { id: demandeId },
        select: { sender: { select: { email: true, firstName: true } } },
      });

      return {
        expediteurEmail: demande?.sender.email ?? "",
        expediteurPrenom: demande?.sender.firstName ?? "",
        villeDepart: trajet.cityFrom,
        villeArrivee: trajet.cityTo,
      };
    });
  }
}
