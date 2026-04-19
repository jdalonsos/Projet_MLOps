// src/utilisateurs/infrastructure/SupabaseAuthService.ts
// Implémentation de AuthService via Supabase Admin Auth
// SUPABASE_SERVICE_ROLE_KEY — côté serveur uniquement, jamais exposé côté client

import { createClient } from "@supabase/supabase-js";

import type { AuthService } from "@/utilisateurs/usecases/InscrireUtilisateur";
import type { SupprimerCompteAuthService } from "@/utilisateurs/usecases/SupprimerCompte";

export class SupabaseAuthService implements AuthService, SupprimerCompteAuthService {
  private readonly supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  async creerCompte(email: string, motDePasse: string): Promise<{ id: string; email: string }> {
    const { data, error } = await this.supabaseAdmin.auth.admin.createUser({
      email,
      password: motDePasse,
      email_confirm: true, // Confirmation automatique — email envoyé séparément via Resend
    });

    if (error) {
      if (
        error.message.includes("already registered") ||
        error.message.includes("already been registered") ||
        error.message.includes("email address has already")
      ) {
        throw new Error("EMAIL_DEJA_UTILISE");
      }
      throw new Error(error.message);
    }

    if (!data.user) throw new Error("CREATION_COMPTE_ECHOUEE");

    return { id: data.user.id, email: data.user.email! };
  }

  async supprimerCompteAuth(id: string): Promise<void> {
    const { error } = await this.supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw new Error(error.message);
  }
}
