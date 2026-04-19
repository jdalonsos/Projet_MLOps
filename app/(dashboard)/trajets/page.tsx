// app/(dashboard)/trajets/page.tsx — Liste des trajets du transporteur connecté, Server Component
import Link from "next/link";
import { redirect } from "next/navigation";

import { PlusIcon, TruckIcon } from "lucide-react";

import { EmptyState } from "@components/commun/EmptyState";
import { LigneTrajets } from "@components/trajets/LigneTrajets";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { TrajetRepositoryPrisma } from "@/trajets/infrastructure/TrajetRepositoryPrisma";
import { ListerTrajetsTransporteur } from "@/trajets/usecases/ListerTrajetsTransporteur";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

export default async function TrajetsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(user.id);
  if (!utilisateur) redirect("/login");

  const trajets = await new ListerTrajetsTransporteur(new TrajetRepositoryPrisma()).executer(
    utilisateur.id,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes trajets</h1>
          <p className="mt-1 text-sm text-slate-500">
            {trajets.length} trajet{trajets.length !== 1 ? "s" : ""} publiés
          </p>
        </div>
        <Link
          href="/trajets/nouveau"
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-600"
        >
          <PlusIcon className="h-4 w-4" />
          Publier un trajet
        </Link>
      </div>

      {trajets.length === 0 ? (
        <EmptyState
          icone={TruckIcon}
          titre="Aucun trajet publié"
          description="Publiez votre premier trajet pour commencer à transporter des colis."
          cta={{ label: "Publier mon premier trajet", href: "/trajets/nouveau" }}
        />
      ) : (
        <div className="space-y-3">
          {trajets.map((t) => (
            <LigneTrajets
              key={t.id}
              id={t.id}
              villeDepart={t.villeDepart}
              villeArrivee={t.villeArrivee}
              date={t.date}
              capaciteKg={t.capaciteKg}
              prixEuros={t.prixEuros}
              statut={t.statut}
            />
          ))}
        </div>
      )}
    </div>
  );
}
