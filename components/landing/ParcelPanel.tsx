'use client'

import { Camera, Package2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { ColisExperience } from '@/src/logistique/domain/modeles'

interface ParcelPanelProps {
  colis: ColisExperience
  onChoisirPhoto: (photoId: string) => void
  photoActiveId: string
}

const themes = {
  azur: 'from-sky-100 via-blue-50 to-white',
  sable: 'from-amber-100 via-orange-50 to-white',
  acier: 'from-slate-200 via-slate-100 to-white',
}

export function ParcelPanel({ colis, onChoisirPhoto, photoActiveId }: ParcelPanelProps) {
  const photoActive = colis.photos.find((photo) => photo.id === photoActiveId) ?? colis.photos[0]

  return (
    <Card
      id="colis"
      className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.10)]"
    >
      <CardContent className="p-0">
        <div className="border-b border-slate-100 bg-[linear-gradient(135deg,#eff6ff_0%,#f8fbff_55%,#ffffff_100%)] p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                Dossier colis
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">{colis.nom}</h2>
              <p className="mt-2 text-sm text-slate-500">{colis.resume}</p>
            </div>
            <div className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {colis.statut}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {colis.photos.map((photo) => (
              <button
                key={photo.id}
                className={[
                  'relative overflow-hidden rounded-[1.4rem] border p-4 text-left transition',
                  photo.id === photoActiveId
                    ? 'border-[#0a66ff] shadow-[0_12px_30px_rgba(10,102,255,0.16)]'
                    : 'border-slate-200 hover:border-sky-200',
                  `bg-[linear-gradient(135deg,var(--tw-gradient-stops))] ${themes[photo.theme]}`,
                ].join(' ')}
                onClick={() => onChoisirPhoto(photo.id)}
                type="button"
              >
                <div className="absolute right-3 top-3 rounded-full bg-white/80 p-2 text-[#0a66ff] shadow-sm">
                  <Camera className="h-4 w-4" />
                </div>
                <div className="mt-14 space-y-1">
                  <p className="text-sm font-semibold text-slate-950">{photo.titre}</p>
                  <p className="text-xs text-slate-500">{photo.legende}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 p-6 text-sm text-slate-600 sm:grid-cols-2">
          {colis.details.map((detail) => (
            <div key={detail.label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                {detail.label}
              </p>
              <p className="mt-2 text-base font-semibold text-slate-950">{detail.valeur}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-white p-2 text-[#0a66ff] shadow-sm">
              <Package2 className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-950">{photoActive.titre}</p>
              <p className="mt-1 text-sm text-slate-500">{photoActive.description}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
