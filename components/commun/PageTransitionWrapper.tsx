"use client";
// components/commun/PageTransitionWrapper.tsx
// Déclenche l'animation fade-up à chaque changement de route.
// La prop key={pathname} force React à remonter le div et rejouer l'animation.

import { usePathname } from "next/navigation";

export function PageTransitionWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-fade-up">
      {children}
    </div>
  );
}
