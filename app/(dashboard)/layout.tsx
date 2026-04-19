// app/(dashboard)/layout.tsx — Layout dashboard : sidebar + header + bottom nav
// Server Component — récupère l'user Supabase + son rôle Prisma, passe en props
import { redirect } from "next/navigation";

import { BottomNav } from "@components/commun/BottomNav";
import { Header } from "@components/commun/Header";
import { PageTransitionWrapper } from "@components/commun/PageTransitionWrapper";
import { Sidebar } from "@components/commun/Sidebar";

import { prisma } from "@/commun/infrastructure/prisma";
import { createClient } from "@/commun/infrastructure/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { firstName: true, lastName: true, role: true },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-stone-100 dark:bg-slate-900">
      {/* Sidebar desktop */}
      <Sidebar role={user.role} />

      {/* Colonne principale */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header firstName={user.firstName} lastName={user.lastName} />

        {/* Contenu scrollable + padding bottom mobile pour la bottom nav */}
        <main className="flex-1 overflow-y-auto p-4 pb-24 md:p-6 lg:pb-6">
            <PageTransitionWrapper>{children}</PageTransitionWrapper>
          </main>
      </div>

      {/* Bottom nav mobile */}
      <BottomNav role={user.role} />
    </div>
  );
}
