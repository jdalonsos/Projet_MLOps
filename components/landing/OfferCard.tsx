import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { OffreExperience } from '@/src/logistique/domain/modeles'

interface OfferCardProps {
  active: boolean
  offre: OffreExperience
  onSelect: () => void
}

export function OfferCard({ active, offre, onSelect }: OfferCardProps) {
  return (
    <Card
      className={[
        'overflow-hidden rounded-[1.75rem] border bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)] transition',
        active
          ? 'border-[#0a66ff] shadow-[0_24px_70px_rgba(10,102,255,0.16)]'
          : 'border-slate-200 hover:-translate-y-0.5 hover:shadow-[0_24px_70px_rgba(15,23,42,0.12)]',
      ].join(' ')}
    >
      <CardContent className="p-5 md:p-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.78fr_0.72fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0a66ff]">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-semibold text-slate-950">{offre.transporteur}</p>
                  {offre.recommandee ? (
                    <Badge className="rounded-full bg-[#0a66ff] text-white hover:bg-[#0a66ff]">
                      Recommandee
                    </Badge>
                  ) : null}
                </div>
                <p className="text-sm text-slate-500">
                  {offre.typeVehicule} - {offre.note} / 5
                </p>
              </div>
              <Badge className="rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                Verifie
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Enlevement
                </p>
                <p className="mt-2 text-xl font-semibold text-slate-950">{offre.depart}</p>
                <p className="text-sm text-slate-500">{offre.heureDepart}</p>
              </div>
              <div className="flex items-center justify-center text-slate-300">
                <ArrowRight className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Livraison
                </p>
                <p className="mt-2 text-xl font-semibold text-slate-950">{offre.arrivee}</p>
                <p className="text-sm text-slate-500">{offre.heureArrivee}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {offre.avantages.map((avantage) => (
                <Badge
                  key={avantage}
                  variant="secondary"
                  className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-100"
                >
                  {avantage}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid gap-3 rounded-[1.5rem] bg-slate-50 p-4 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Capacite</span>
              <span className="font-semibold text-slate-950">{offre.capaciteAffichee}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Volume</span>
              <span className="font-semibold text-slate-950">{offre.volumeAffiche}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Delai</span>
              <span className="font-semibold text-slate-950">{offre.delaiAffiche}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 text-amber-400" />
                Satisfaction
              </span>
              <span className="font-semibold text-slate-950">{offre.satisfaction}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-4">
            <div>
              <p className="text-sm text-slate-500">A partir de</p>
              <p className="mt-1 text-4xl font-semibold text-slate-950">{offre.prixAffiche}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                <Clock3 className="h-4 w-4 text-[#0a66ff]" />
                Reponse en {offre.tempsReponseAffiche}
              </p>
              <p className="mt-2 text-sm font-medium text-[#0a66ff]">Score TRUCKMI: {offre.score}</p>
            </div>
            <div className="space-y-2">
              <Button className="w-full rounded-2xl bg-[#0a66ff] text-white hover:bg-[#0957d8]">
                Voir offre
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-2xl border-slate-200 bg-white text-slate-700"
              >
                Contacter
              </Button>
              <button
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-sky-200 hover:bg-slate-50"
                onClick={onSelect}
                type="button"
              >
                {active ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                {active ? 'Masquer les options' : 'Ouvrir les options'}
              </button>
            </div>
          </div>
        </div>

        {active ? (
          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 lg:grid-cols-[1fr_0.85fr]">
            <div className="rounded-[1.5rem] bg-slate-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                Options incluses
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {offre.optionsOuvertes.map((option) => (
                  <div
                    key={option}
                    className="flex items-start gap-2 rounded-2xl bg-white px-3 py-3 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                    <span>{option}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] bg-slate-950 p-4 text-white">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                Etapes de mission
              </p>
              <div className="mt-3 space-y-3">
                {offre.etapes.map((etape) => (
                  <div key={etape} className="rounded-2xl bg-white/5 px-3 py-3 text-sm text-slate-200">
                    {etape}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}