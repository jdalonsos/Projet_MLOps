"use client";
// components/commun/NavItem.tsx — Lien de navigation avec état actif basé sur pathname
// "use client" isolé ici pour ne pas contaminer Sidebar (Server Component)
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  /** Mode d'affichage : sidebar (vertical) ou bottom-nav (horizontal) */
  mode?: "sidebar" | "bottom";
}

export function NavItem({ href, label, icon, mode = "sidebar" }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  if (mode === "bottom") {
    return (
      <Link
        href={href}
        className={[
          "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition-colors",
          isActive ? "text-orange-400" : "text-slate-400 hover:text-white",
        ].join(" ")}
        aria-current={isActive ? "page" : undefined}
      >
        <span className="h-5 w-5">{icon}</span>
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={[
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-orange-500 text-white"
          : "text-slate-300 hover:bg-slate-700 hover:text-white",
      ].join(" ")}
      aria-current={isActive ? "page" : undefined}
    >
      <span className="h-5 w-5 shrink-0">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
