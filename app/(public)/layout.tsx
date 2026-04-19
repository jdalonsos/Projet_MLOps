// app/(public)/layout.tsx — Layout pages publiques avec nav marketing
import Link from "next/link";

import { ThemeToggle } from "@components/commun/ThemeToggle";
import { createClient } from "@/commun/infrastructure/supabase/server";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav publique */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          {/* Logo */}
          <Link href="/" className="text-xl font-bold tracking-tight text-slate-800">
            TRUCK<span className="text-orange-500">MI</span>
          </Link>

          {/* Liens + CTA */}
          <div className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/recherche"
              className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 sm:block"
            >
              Rechercher un trajet
            </Link>
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-600"
              >
                Mon espace →
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                >
                  Connexion
                </Link>
                <Link
                  href="/inscription"
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-600"
                >
                  Inscription
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Contenu — pas de max-width ici, chaque section gère le sien */}
      <main>{children}</main>
    </div>
  );
}
