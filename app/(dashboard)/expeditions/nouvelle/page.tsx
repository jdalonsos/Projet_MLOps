// app/(dashboard)/expeditions/nouvelle/page.tsx
// Server Component — vérifie l'auth, rend le titre + formulaire
import { redirect } from "next/navigation";

import { createClient } from "@/commun/infrastructure/supabase/server";

import FormulaireNouvelleExpedition from "./FormulaireNouvelleExpedition";

export default async function NouvelleExpeditionPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Publier une demande de transport</h1>
        <p className="mt-1 text-sm text-slate-500">
          Décrivez votre besoin et trouvez un transporteur disponible sur votre itinéraire.
        </p>
      </div>
      <FormulaireNouvelleExpedition />
    </div>
  );
}
