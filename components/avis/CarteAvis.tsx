// components/avis/CarteAvis.tsx
interface CarteAvisProps {
  note: number;
  commentaire: string | null;
  createdAt: string; // ISO string
  auteur: { prenom: string; nom: string };
}

export function CarteAvis({ note, commentaire, createdAt, auteur }: CarteAvisProps) {
  const dateFormatee = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
    new Date(createdAt),
  );
  return (
    <div className="space-y-1.5 py-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((e) => (
            <span key={e} className={`text-lg ${e <= note ? "text-orange-400" : "text-slate-200"}`}>
              ★
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-400">{dateFormatee}</p>
      </div>
      {commentaire && <p className="text-sm text-slate-700">&ldquo;{commentaire}&rdquo;</p>}
      <p className="text-xs font-medium text-slate-500">
        — {auteur.prenom} {auteur.nom.charAt(0)}.
      </p>
    </div>
  );
}
