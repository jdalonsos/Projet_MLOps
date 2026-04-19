// src/utilisateurs/infrastructure/UtilisateurRepositoryPrisma.ts
// Implémentation Prisma de UtilisateurRepository — seule couche qui connaît Prisma

import { prisma } from "@/commun/infrastructure/prisma";
import type {
  NouvelUtilisateur,
  Utilisateur,
  ProfilPublicTransporteur,
  AvisPublic,
} from "@/utilisateurs/domain/Utilisateur";
import type { UtilisateurRepository } from "@/utilisateurs/domain/UtilisateurRepository";

export class UtilisateurRepositoryPrisma implements UtilisateurRepository {
  async sauvegarder(utilisateur: NouvelUtilisateur): Promise<void> {
    await prisma.user.create({
      data: {
        id: utilisateur.id,
        email: utilisateur.email,
        role: utilisateur.role,
        firstName: utilisateur.prenom,
        lastName: utilisateur.nom,
        phone: utilisateur.telephone,
        referredBy: utilisateur.referredBy,
      },
    });
  }

  async trouverParId(id: string): Promise<Utilisateur | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        reservationRapide: true,
        createdAt: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      prenom: user.firstName,
      nom: user.lastName,
      telephone: user.phone ?? undefined,
      reservationRapide: user.reservationRapide,
      createdAt: user.createdAt,
    };
  }

  async trouverProfilPublic(id: string): Promise<ProfilPublicTransporteur | null> {
    const [user, avisRaw, trajetsActifsCount] = await Promise.all([
      prisma.user.findUnique({
        where: { id },
        select: { id: true, role: true, firstName: true, lastName: true, createdAt: true },
      }),
      prisma.review.findMany({
        where: { targetId: id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          author: { select: { firstName: true, lastName: true } },
        },
      }),
      prisma.trip.count({ where: { carrierId: id, status: "OPEN" } }),
    ]);

    if (!user) return null;
    if (user.role !== "CARRIER" && user.role !== "BOTH") return null;

    const avis: AvisPublic[] = avisRaw.map((a) => ({
      id: a.id,
      note: a.rating,
      commentaire: a.comment,
      createdAt: a.createdAt,
      auteur: { prenom: a.author.firstName, nom: a.author.lastName },
    }));

    const noteMoyenne =
      avis.length > 0 ? avis.reduce((sum, a) => sum + a.note, 0) / avis.length : null;

    return {
      id: user.id,
      prenom: user.firstName,
      nom: user.lastName,
      createdAt: user.createdAt,
      noteMoyenne,
      nombreAvis: avis.length,
      avis,
      trajetsActifsCount,
    };
  }

  async trouverReferralCode(id: string): Promise<string | null> {
    const user = await prisma.user.findUnique({ where: { id }, select: { referralCode: true } });
    return user?.referralCode ?? null;
  }

  async sauvegarderReferralCode(id: string, code: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { referralCode: code } });
  }

  async compterFilleuls(referralCode: string): Promise<number> {
    return prisma.user.count({ where: { referredBy: referralCode } });
  }

  async supprimer(id: string): Promise<void> {
    // Supprime d'abord les avis (pas de onDelete: Cascade sur Review.author/target)
    // puis l'utilisateur (cascade : vehicles → trips → bookings → messages, shipmentRequests)
    await prisma.$transaction([
      prisma.review.deleteMany({ where: { OR: [{ authorId: id }, { targetId: id }] } }),
      prisma.user.delete({ where: { id } }),
    ]);
  }

  async trouverParEmail(email: string): Promise<Utilisateur | null> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        reservationRapide: true,
        createdAt: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      prenom: user.firstName,
      nom: user.lastName,
      telephone: user.phone ?? undefined,
      reservationRapide: user.reservationRapide,
      createdAt: user.createdAt,
    };
  }

  async activerReservationRapide(id: string, activer: boolean): Promise<void> {
    await prisma.user.update({ where: { id }, data: { reservationRapide: activer } });
  }
}
