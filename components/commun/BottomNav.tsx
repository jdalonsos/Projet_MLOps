"use client";
// components/commun/BottomNav.tsx — Barre de navigation mobile (< 1024px)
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
    label: "Accueil",
    icon: <HomeIcon className="h-5 w-5" />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
  {
    href: "/trajets",
    label: "Trajets",
    icon: <TruckIcon className="h-5 w-5" />,
    roles: ["CARRIER", "BOTH"],
  },
  {
    href: "/expeditions",
    label: "Expéditions",
    icon: <PackageIcon className="h-5 w-5" />,
    roles: ["SENDER", "BOTH"],
  },
  {
    href: "/reservations",
    label: "Réservations",
    icon: <PackageIcon className="h-5 w-5" />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
  {
    href: "/messagerie",
    label: "Messages",
    icon: <MessageSquareIcon className="h-5 w-5" />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
  {
    href: "/profil",
    label: "Profil",
    icon: <UserIcon className="h-5 w-5" />,
    roles: ["SENDER", "CARRIER", "BOTH"],
  },
];

interface BottomNavProps {
  role: UserRole;
}

export function BottomNav({ role }: BottomNavProps) {
  const links = NAV_LINKS.filter((l) => l.roles.includes(role));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-700 bg-slate-800 dark:border-slate-900 dark:bg-slate-950 lg:hidden">
      {links.map((link) => (
        <NavItem
          key={link.href}
          href={link.href}
          label={link.label}
          icon={link.icon}
          mode="bottom"
        />
      ))}
    </nav>
  );
}
