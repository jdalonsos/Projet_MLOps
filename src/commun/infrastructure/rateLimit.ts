// src/commun/infrastructure/rateLimit.ts
// Rate limiter en mémoire — sans dépendance externe
// Suffisant pour MVP mono-instance ; remplacer par Upstash Redis en production multi-instance

interface Entree {
  count: number;
  resetAt: number;
}

const store = new Map<string, Entree>();

// Nettoyage périodique pour éviter les fuites mémoire (toutes les 5 minutes)
setInterval(
  () => {
    const now = Date.now();
    for (const [key, entree] of store.entries()) {
      if (entree.resetAt < now) store.delete(key);
    }
  },
  5 * 60 * 1000,
);

function extraireIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "inconnu";
}

interface ResultatLimite {
  ok: boolean;
  retryAfter: number; // secondes restantes avant reset (0 si ok)
}

/**
 * Vérifie si la requête dépasse la limite de débit.
 * @param req      - La requête Next.js
 * @param cle      - Identifiant de la route (ex: "login", "trajets")
 * @param limite   - Nombre max de requêtes autorisées dans la fenêtre
 * @param fenetreMs - Durée de la fenêtre en millisecondes (ex: 60_000 pour 1 min)
 */
export function verifierLimite(
  req: Request,
  cle: string,
  limite: number,
  fenetreMs: number,
): ResultatLimite {
  const ip = extraireIp(req);
  const storeKey = `${ip}:${cle}`;
  const now = Date.now();

  const entree = store.get(storeKey);

  if (!entree || entree.resetAt < now) {
    // Première requête ou fenêtre expirée — initialiser
    store.set(storeKey, { count: 1, resetAt: now + fenetreMs });
    return { ok: true, retryAfter: 0 };
  }

  if (entree.count >= limite) {
    const retryAfter = Math.ceil((entree.resetAt - now) / 1000);
    return { ok: false, retryAfter };
  }

  entree.count += 1;
  return { ok: true, retryAfter: 0 };
}
