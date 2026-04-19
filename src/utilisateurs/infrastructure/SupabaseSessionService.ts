// src/utilisateurs/infrastructure/SupabaseSessionService.ts
// Implémentation de SessionService via Supabase Auth SSR
// Les cookies de session sont injectés via le Response headers

import { cookies } from "next/headers";

import { createServerClient, type CookieOptions } from "@supabase/ssr";

import type { SessionService } from "@/utilisateurs/usecases/ConnecterUtilisateur";

export class SupabaseSessionService implements SessionService {
  async connecter(email: string, motDePasse: string): Promise<{ id: string; email: string }> {
    const cookieStore = cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          },
        },
      },
    );

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: motDePasse,
    });

    if (error) {
      if (
        error.message.includes("Invalid login credentials") ||
        error.message.includes("invalid_credentials")
      ) {
        throw new Error("IDENTIFIANTS_INVALIDES");
      }
      throw new Error(error.message);
    }

    if (!data.user) throw new Error("CONNEXION_ECHOUEE");

    return { id: data.user.id, email: data.user.email! };
  }
}
