// components/commun/CommentCaMarche.tsx — Section "Comment ça marche", Server Component
import { CheckCircleIcon, SearchIcon, TruckIcon } from "lucide-react";

interface Etape {
  numero: number;
  icon: React.ReactNode;
  titre: string;
  description: string;
}

const ETAPES: Etape[] = [
  {
    numero: 1,
    icon: <TruckIcon className="h-10 w-10 text-orange-500" />,
    titre: "Publie ton trajet ou ton besoin",
    description:
      "Transporteur ? Publie ton trajet avec la capacité disponible. Expéditeur ? Dépose ta demande de transport en 2 minutes.",
  },
  {
    numero: 2,
    icon: <SearchIcon className="h-10 w-10 text-orange-500" />,
    titre: "Trouve la bonne correspondance",
    description:
      "Notre moteur de recherche te connecte avec les trajets compatibles selon ta ville, ta date et le poids de tes colis.",
  },
  {
    numero: 3,
    icon: <CheckCircleIcon className="h-10 w-10 text-orange-500" />,
    titre: "Livre et confirme",
    description:
      "Échangez via la messagerie intégrée, confirmez la livraison et laissez un avis pour construire la confiance.",
  },
];

export function CommentCaMarche() {
  return (
    <section className="bg-stone-200/60 px-6 py-20 dark:bg-slate-800/50">
      <div className="mx-auto max-w-5xl">
        {/* Titre */}
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold text-slate-900">Comment ça marche ?</h2>
          <p className="mt-3 text-slate-500">Simple, rapide, efficace — en 3 étapes.</p>
        </div>

        {/* Étapes */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {ETAPES.map((etape) => (
            <div key={etape.numero} className="flex flex-col items-center text-center">
              {/* Numéro */}
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
                {etape.icon}
              </div>

              {/* Connecteur — visible uniquement desktop entre les étapes */}
              <span className="mb-3 text-xs font-bold uppercase tracking-widest text-orange-400">
                Étape {etape.numero}
              </span>

              <h3 className="mb-2 text-lg font-semibold text-slate-800">{etape.titre}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{etape.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
