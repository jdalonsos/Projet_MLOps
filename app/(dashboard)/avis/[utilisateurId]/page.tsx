// app/(dashboard)/avis/[utilisateurId]/page.tsx
// Avis reçus par un utilisateur — Server Component

import { notFound } from "next/navigation";

import { AvisRepositoryPrisma } from "@/avis/infrastructure/AvisRepositoryPrisma";
import { ListerAvisUtilisateur } from "@/avis/usecases/ListerAvisUtilisateur";
import { UtilisateurRepositoryPrisma } from "@/utilisateurs/infrastructure/UtilisateurRepositoryPrisma";

function Etoiles({ note }: { note: number }) {
  return (
    <span className="text-yellow-400">
      {"★".repeat(note)}
      <span className="text-gray-300">{"★".repeat(5 - note)}</span>
    </span>
  );
}

export default async function AvisUtilisateurPage({
  params,
}: {
  params: { utilisateurId: string };
}) {
  const utilisateur = await new UtilisateurRepositoryPrisma().trouverParId(params.utilisateurId);
  if (!utilisateur) notFound();

  const avis = await new ListerAvisUtilisateur(new AvisRepositoryPrisma()).executer(
    params.utilisateurId,
  );

  const moyenneNote =
    avis.length > 0 ? avis.reduce((acc, a) => acc + a.note, 0) / avis.length : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Avis pour {utilisateur.prenom} {utilisateur.nom}
        </h1>
        {moyenneNote !== null ? (
          <p className="mt-1 text-sm text-gray-600">
            <Etoiles note={Math.round(moyenneNote)} /> — {moyenneNote.toFixed(1)} / 5 ({avis.length}{" "}
            avis)
          </p>
        ) : (
          <p className="mt-1 text-sm text-gray-500">Aucun avis pour le moment.</p>
        )}
      </div>

      {avis.length > 0 && (
        <ul className="space-y-4">
          {avis.map((a) => {
            const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
              a.createdAt,
            );
            return (
              <li key={a.id} className="rounded-lg bg-white p-5 shadow">
                <div className="flex items-center justify-between">
                  <Etoiles note={a.note} />
                  <span className="text-xs text-gray-400">{date}</span>
                </div>
                {a.commentaire && <p className="mt-2 text-sm text-gray-700">{a.commentaire}</p>}
                <p className="mt-2 text-xs text-gray-500">
                  Par {a.auteur.prenom} {a.auteur.nom}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <a href="/dashboard" className="block text-center text-sm text-blue-600 underline">
        ← Retour au tableau de bord
      </a>
    </div>
  );
}
