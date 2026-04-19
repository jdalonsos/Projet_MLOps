"use client";
// components/commun/LogoutButton.tsx — Bouton déconnexion Client Component
// Isolé ici pour ne pas contaminer Header (Server Component)
import { useState } from "react";

import { useRouter } from "next/navigation";

import { LogOutIcon } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
      aria-label="Se déconnecter"
    >
      <LogOutIcon className="h-4 w-4" />
      <span className="hidden sm:inline">{isLoading ? "..." : "Déconnexion"}</span>
    </button>
  );
}
