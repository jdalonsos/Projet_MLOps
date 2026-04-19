// components/commun/Sidebar.tsx — Sidebar desktop (≥ 1024px), Server Component
import { HomeIcon, MessageSquareIcon, PackageIcon, TruckIcon, UserIcon } from "lucide-react";

import { NavItem } from "@components/commun/NavItem";

type UserRole = "SENDER" | "CARRIER" | "BOTH";

interface NavLink {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const NAV_LINKS: NavLink[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <HomeIcon />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
  {
    href: "/trajets",
    label: "Trajets",
    icon: <TruckIcon />,
    roles: ["CARRIER", "BOTH"],
  },
  {
    href: "/expeditions",
    label: "Expéditions",
    icon: <PackageIcon />,
    roles: ["SENDER", "BOTH"],
  },
  {
    href: "/reservations",
    label: "Réservations",
    icon: <PackageIcon />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
  {
    href: "/messagerie",
    label: "Messagerie",
    icon: <MessageSquareIcon />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
  {
    href: "/profil",
    label: "Profil",
    icon: <UserIcon />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
];

interface SidebarProps {
  role: UserRole;
}

export function Sidebar({ role }: SidebarProps) {
  const links = NAV_LINKS.filter((l) => l.roles.includes(role));

  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-slate-800 dark:bg-slate-950 lg:flex">
      {/* Logo */}
      <div className="flex h-16 items-center px-5">
        <span className="text-xl font-bold tracking-tight text-white">
          TRUCK<span className="text-orange-400">MI</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
        {links.map((link) => (
          <NavItem key={link.href} href={link.href} label={link.label} icon={link.icon} />
        ))}
      </nav>
    </aside>
  );
}
