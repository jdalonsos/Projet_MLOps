// components/commun/Header.tsx — Header dashboard, Server Component
import { LogoutButton } from "@components/commun/LogoutButton";
import { ThemeToggle } from "@components/commun/ThemeToggle";

interface HeaderProps {
  firstName: string;
  lastName: string;
}

function Initiales({ firstName, lastName }: { firstName: string; lastName: string }) {
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-sm font-semibold text-white">
      {initials}
    </span>
  );
}

export function Header({ firstName, lastName }: HeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
      {/* Logo mobile uniquement — masqué sur desktop où la sidebar l'affiche */}
      <span className="text-lg font-bold tracking-tight text-slate-800 lg:hidden">
        TRUCK<span className="text-orange-500">MI</span>
      </span>

      {/* Spacer desktop */}
      <div className="hidden lg:block" />

      {/* Utilisateur + déconnexion */}
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />
        <Initiales firstName={firstName} lastName={lastName} />
        <span className="hidden text-sm font-medium text-slate-700 sm:block">
          {firstName} {lastName}
        </span>
        <LogoutButton />
      </div>
    </header>
  );
}
