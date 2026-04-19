// app/(public)/confidentialite/page.tsx
// Politique de confidentialité RGPD — page statique, accessible sans connexion

import Link from "next/link";

export const metadata = {
  title: "Politique de confidentialité — TRUCKMI",
  description: "Comment TRUCKMI collecte, utilise et protège vos données personnelles.",
};

export default function ConfidentialitePage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-sm text-slate-700">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Politique de confidentialité</h1>
      <p className="mb-8 text-xs text-slate-400">Dernière mise à jour : 11 avril 2026</p>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">1. Responsable du traitement</h2>
        <p>
          TRUCKMI est responsable du traitement de vos données personnelles collectées via la
          plateforme truckmi.fr.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">2. Données collectées</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Nom, prénom, adresse email, numéro de téléphone (inscription)</li>
          <li>Informations sur vos véhicules (transporteurs)</li>
          <li>Données de trajets, réservations et expéditions publiées</li>
          <li>Messages échangés dans le cadre d&apos;une réservation</li>
          <li>Avis laissés après une livraison</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">3. Finalités du traitement</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Création et gestion de votre compte</li>
          <li>Mise en relation expéditeurs / transporteurs</li>
          <li>Envoi de notifications transactionnelles (email)</li>
          <li>Amélioration de la plateforme</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">4. Base légale</h2>
        <p>
          Le traitement est fondé sur l&apos;exécution du contrat (CGU) que vous acceptez à
          l&apos;inscription, ainsi que sur votre consentement pour les communications facultatives.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">5. Conservation des données</h2>
        <p>
          Vos données sont conservées pendant la durée de vie de votre compte, puis supprimées dans
          un délai de 30 jours après sa clôture, sauf obligation légale de conservation.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">6. Vos droits (RGPD)</h2>
        <p className="mb-2">Conformément au RGPD, vous disposez des droits suivants :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Droit d&apos;accès</strong> : obtenir une copie de vos données
          </li>
          <li>
            <strong>Droit de rectification</strong> : corriger vos données inexactes
          </li>
          <li>
            <strong>Droit à l&apos;effacement</strong> : supprimer votre compte et vos données
          </li>
          <li>
            <strong>Droit à la portabilité</strong> : recevoir vos données dans un format lisible
          </li>
          <li>
            <strong>Droit d&apos;opposition</strong> : vous opposer à certains traitements
          </li>
        </ul>
        <p className="mt-3">
          Pour exercer ces droits, utilisez la fonctionnalité de{" "}
          <Link href="/profil" className="text-orange-600 underline hover:text-orange-700">
            suppression de compte
          </Link>{" "}
          disponible dans votre profil, ou contactez-nous à{" "}
          <span className="font-medium">rgpd@truckmi.fr</span>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-slate-800">7. Sous-traitants</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Supabase</strong> — hébergement BDD et authentification (UE)
          </li>
          <li>
            <strong>Vercel</strong> — hébergement de l&apos;application
          </li>
          <li>
            <strong>Resend</strong> — envoi d&apos;emails transactionnels
          </li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-base font-semibold text-slate-800">8. Contact & réclamation</h2>
        <p>
          Pour toute question : <span className="font-medium">rgpd@truckmi.fr</span>
          <br />
          Vous pouvez également déposer une réclamation auprès de la{" "}
          <strong>CNIL</strong> (cnil.fr).
        </p>
      </section>
    </main>
  );
}
