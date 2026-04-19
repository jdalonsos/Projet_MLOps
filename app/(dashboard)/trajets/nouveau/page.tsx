// app/(dashboard)/trajets/nouveau/page.tsx
// Server Component — charge les véhicules, passe en props au formulaire
import { redirect } from "next/navigation";

import { createClient } from "@/commun/infrastructure/supabase/server";
import { VehiculeRepositoryPrisma } from "@/utilisateurs/infrastructure/VehiculeRepositoryPrisma";
import { ListerVehicules } from "@/utilisateurs/usecases/ListerVehicules";

import FormulaireNouveauTrajet from "./FormulaireNouveauTrajet";

export default async function NouveauTrajetPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const vehicules = await new ListerVehicules(new VehiculeRepositoryPrisma()).executer(user.id);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Publier un trajet</h1>
        <p className="mt-1 text-sm text-slate-500">
          Renseignez les informations de votre trajet pour être mis en relation avec des
          expéditeurs.
        </p>
      </div>
      <FormulaireNouveauTrajet vehicules={vehicules} />
    </div>
  );
}
