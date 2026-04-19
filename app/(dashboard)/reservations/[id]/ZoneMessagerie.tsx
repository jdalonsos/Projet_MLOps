"use client";
// app/(dashboard)/reservations/[id]/ZoneMessagerie.tsx
// Affiche les messages et le formulaire d'envoi — client component

import { useEffect, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { SendIcon } from "lucide-react";

interface MessageAffiche {
  id: string;
  contenu: string;
  createdAt: string; // ISO string (sérialisable depuis le server component)
  auteur: { id: string; prenom: string; nom: string };
}

interface ZoneMessagerieProps {
  reservationId: string;
  userId: string;
  messages: MessageAffiche[];
  peutEcrire: boolean;
}

export function ZoneMessagerie({
  reservationId,
  userId,
  messages,
  peutEcrire,
}: ZoneMessagerieProps) {
  const router = useRouter();
  const [contenu, setContenu] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [messagesLocaux, setMessagesLocaux] = useState<MessageAffiche[]>(messages);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Sync avec les données serveur (après router.refresh())
  useEffect(() => {
    setMessagesLocaux(messages);
  }, [messages]);

  // Scroll automatique vers le dernier message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesLocaux]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texte = contenu.trim();
    if (!texte) return;

    // Optimistic update : affiche le message immédiatement côté droit
    const optimisticId = `optimistic-${Date.now()}`;
    setMessagesLocaux((prev) => [
      ...prev,
      {
        id: optimisticId,
        contenu: texte,
        createdAt: new Date().toISOString(),
        auteur: { id: userId, prenom: "", nom: "" },
      },
    ]);
    setContenu("");
    setErreur(null);
    setIsLoading(true);

    try {
      const res = await fetch(`/api/messagerie/${reservationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contenu: texte }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        // Rollback : retire le message optimiste, restaure l'input
        setMessagesLocaux((prev) => prev.filter((m) => m.id !== optimisticId));
        setContenu(texte);
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }
      router.refresh(); // sync en arrière-plan — useEffect mettra à jour messagesLocaux
    } catch {
      setMessagesLocaux((prev) => prev.filter((m) => m.id !== optimisticId));
      setContenu(texte);
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Messagerie
      </h2>

      {/* Liste des messages */}
      <div className="mb-4 max-h-80 space-y-3 overflow-y-auto pr-1">
        {messagesLocaux.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Aucun message pour le moment.</p>
        ) : (
          messagesLocaux.map((msg) => {
            const estMoi = msg.auteur.id === userId;
            const date = new Intl.DateTimeFormat("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
              day: "2-digit",
              month: "short",
            }).format(new Date(msg.createdAt));

            return (
              <div key={msg.id} className={`flex ${estMoi ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs rounded-2xl px-4 py-2.5 text-sm ${
                    estMoi ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {!estMoi && (
                    <p className="mb-0.5 text-xs font-semibold opacity-60">
                      {msg.auteur.prenom} {msg.auteur.nom}
                    </p>
                  )}
                  <p>{msg.contenu}</p>
                  <p className={`mt-1 text-xs ${estMoi ? "text-blue-200" : "text-slate-400"}`}>
                    {date}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Formulaire d'envoi */}
      {peutEcrire ? (
        <>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              placeholder="Votre message..."
              disabled={isLoading}
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !contenu.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              <SendIcon className="h-4 w-4" />
              {isLoading ? "..." : "Envoyer"}
            </button>
          </form>
          {erreur && <p className="mt-2 text-sm text-red-600">{erreur}</p>}
        </>
      ) : (
        <p className="text-center text-sm text-slate-400">
          La messagerie est désactivée pour cette réservation.
        </p>
      )}
    </section>
  );
}
