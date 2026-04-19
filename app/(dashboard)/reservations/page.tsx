// app/(dashboard)/reservations/page.tsx
// Server Component — charge les réservations, délègue le filtre au Client Component
import { redirect } from "next/navigation";

import { ListeReservations } from "@components/reservations/ListeReservations";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { ReservationRepositoryPrisma } from "@/reservations/infrastructure/ReservationRepositoryPrisma";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

export default async function ReservationsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
  if (!utilisateur) redirect("/login");

  const reservations = await new ReservationRepositoryPrisma().listerParUtilisateur(utilisateur.id);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Mes réservations</h1>
        <p className="mt-1 text-sm text-slate-500">
          {reservations.length} réservation{reservations.length !== 1 ? "s" : ""} au total
        </p>
      </div>
      <ListeReservations reservations={reservations} />
    </div>
  );
}
