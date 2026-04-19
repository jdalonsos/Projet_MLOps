// app/(auth)/layout.tsx — Layout deux colonnes pour les pages Login et Inscription
// Server Component — la colonne gauche est décorative, la droite accueille le formulaire

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Colonne gauche — décorative, masquée sur mobile */}
      <div className="hidden flex-col justify-between bg-slate-800 p-12 lg:flex lg:w-5/12 xl:w-1/2">
        {/* Logo */}
        <span className="text-2xl font-bold tracking-tight text-white">
          TRUCK<span className="text-orange-400">MI</span>
        </span>

        {/* Tagline centrale */}
        <div>
          <p className="text-4xl font-bold leading-tight text-white">
            Envoyez malin.
            <br />
            <span className="text-orange-400">Transportez rentable.</span>
          </p>
          <p className="mt-4 text-slate-400">
            La marketplace collaborative qui connecte expéditeurs et transporteurs partout en
            France.
          </p>
        </div>

        {/* Baseline bas */}
        <p className="text-xs text-slate-500">© 2026 TRUCKMI — Tous droits réservés</p>
      </div>

      {/* Colonne droite — formulaire */}
      <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-12 sm:px-12">
        {/* Logo mobile uniquement */}
        <div className="mb-8 lg:hidden">
          <span className="text-2xl font-bold tracking-tight text-slate-800">
            TRUCK<span className="text-orange-500">MI</span>
          </span>
        </div>

        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
