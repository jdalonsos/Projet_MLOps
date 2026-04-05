'use client'

import dynamic from 'next/dynamic'
import { ExternalLink, MapPinned, Route } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { Coordonnees, OffreExperience } from '@/src/logistique/domain/modeles'

const RouteMap = dynamic(() => import('@/components/landing/RouteMap').then((module) => module.RouteMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-[520px] w-full items-center justify-center bg-[linear-gradient(180deg,#f8fbff_0%,#eff6ff_100%)] text-sm font-medium text-slate-500">
      Chargement de la carte interactive...
    </div>
  ),
})

interface MapBoardProps {
  activeOfferId: string | null
  offres: OffreExperience[]
  onSelectOffer: (offerId: string) => void
}

function construireBbox(depart: Coordonnees, arrivee: Coordonnees) {
  const margeLatitude = 0.45
  const margeLongitude = 0.55
  const minLatitude = Math.min(depart.latitude, arrivee.latitude) - margeLatitude
  const maxLatitude = Math.max(depart.latitude, arrivee.latitude) + margeLatitude
  const minLongitude = Math.min(depart.longitude, arrivee.longitude) - margeLongitude
  const maxLongitude = Math.max(depart.longitude, arrivee.longitude) + margeLongitude

  return {
    centreLatitude: (minLatitude + maxLatitude) / 2,
    centreLongitude: (minLongitude + maxLongitude) / 2,
  }
}

function construireLienCarte(offre: OffreExperience) {
  const bbox = construireBbox(offre.departCoordonnees, offre.arriveeCoordonnees)
  return `https://www.openstreetmap.org/#map=8/${bbox.centreLatitude}/${bbox.centreLongitude}`
}

function construireLienItineraire(offre: OffreExperience) {
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${offre.departCoordonnees.latitude}%2C${offre.departCoordonnees.longitude}%3B${offre.arriveeCoordonnees.latitude}%2C${offre.arriveeCoordonnees.longitude}`
}

export function MapBoard({ activeOfferId, offres, onSelectOffer }: MapBoardProps) {
  const offreActive = offres.find((offre) => offre.id === activeOfferId) ?? offres[0] ?? null

  if (!offreActive) {
    return null
  }

  return (
    <Card className="rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)]">
      <CardContent className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">Carte</p>
            <h3 className="mt-1 text-2xl font-semibold text-slate-950">Itineraire trace dans la carte</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              className="rounded-full bg-sky-50 px-4 py-2 text-sm font-semibold text-[#0a66ff]"
              href={construireLienCarte(offreActive)}
              rel="noreferrer"
              target="_blank"
            >
              <MapPinned className="mr-1 inline h-4 w-4" />
              Ouvrir la carte
            </a>
            <a
              className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700"
              href={construireLienItineraire(offreActive)}
              rel="noreferrer"
              target="_blank"
            >
              <ExternalLink className="mr-1 inline h-4 w-4" />
              Voir itineraire
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-slate-100">
          <RouteMap offre={offreActive} />
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(180deg,#f8fbff_0%,#eff6ff_100%)] p-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Trajet actif</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">
              {offreActive.depart}{' -> '}{offreActive.arrivee}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-600">
              <span className="rounded-full bg-white px-3 py-1">{offreActive.service}</span>
              <span className="rounded-full bg-white px-3 py-1">{offreActive.delaiAffiche}</span>
              <span className="rounded-full bg-white px-3 py-1">{offreActive.capaciteAffichee}</span>
              <span className="rounded-full bg-white px-3 py-1">{offreActive.trace.length} points traces</span>
            </div>
          </div>

          <div className="grid gap-2">
            {offres.map((offre) => {
              const active = offre.id === activeOfferId

              return (
                <button
                  key={offre.id}
                  className={[
                    'flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition',
                    active ? 'border-[#0a66ff] bg-sky-50' : 'border-slate-200 bg-slate-50 hover:border-sky-200',
                  ].join(' ')}
                  onClick={() => onSelectOffer(offre.id)}
                  type="button"
                >
                  <div>
                    <p className="font-semibold text-slate-950">{offre.transporteur}</p>
                    <p className="text-sm text-slate-500">
                      {offre.depart}{' -> '}{offre.arrivee}
                    </p>
                  </div>
                  <div className="text-sm font-semibold text-slate-600">
                    <Route className="mr-1 inline h-4 w-4" />
                    {offre.delaiAffiche}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}