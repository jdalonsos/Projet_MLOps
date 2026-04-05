'use client'

import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { SectionFiltreExperience } from '@/src/logistique/domain/modeles'

interface FilterSidebarProps {
  filtresActifs: string[]
  onBasculerFiltre: (filtreId: string) => void
  onOuvrirSection: (sectionId: string) => void
  pointsFort: string[]
  sectionOuverteId: string
  sections: SectionFiltreExperience[]
}

export function FilterSidebar({
  filtresActifs,
  onBasculerFiltre,
  onOuvrirSection,
  pointsFort,
  sectionOuverteId,
  sections,
}: FilterSidebarProps) {
  return (
    <aside className="space-y-4">
      <Card className="rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
        <CardContent className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-full bg-sky-50 p-2 text-[#0a66ff]">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
                Filtres TRUCKMI
              </p>
              <p className="text-sm text-slate-500">Touchez une section pour ouvrir ses options.</p>
            </div>
          </div>

          <div className="space-y-3">
            {sections.map((section) => {
              const ouverte = sectionOuverteId === section.id

              return (
                <div key={section.id} className="rounded-[1.35rem] border border-slate-200 bg-slate-50">
                  <button
                    className="flex w-full items-center justify-between px-4 py-4 text-left"
                    onClick={() => onOuvrirSection(section.id)}
                    type="button"
                  >
                    <div>
                      <p className="font-semibold text-slate-950">{section.titre}</p>
                      <p className="text-sm text-slate-500">{section.description}</p>
                    </div>
                    {ouverte ? (
                      <ChevronUp className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                  </button>

                  {ouverte ? (
                    <div className="grid gap-2 border-t border-slate-200 px-4 py-4">
                      {section.options.map((option) => {
                        const active = filtresActifs.includes(option.id)

                        return (
                          <button
                            key={option.id}
                            className={[
                              'rounded-2xl border px-3 py-3 text-left text-sm transition',
                              active
                                ? 'border-[#0a66ff] bg-sky-50 text-[#0a66ff]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-sky-200',
                            ].join(' ')}
                            onClick={() => onBasculerFiltre(option.id)}
                            type="button"
                          >
                            <p className="font-semibold">{option.label}</p>
                            <p className="mt-1 text-xs opacity-80">{option.description}</p>
                          </button>
                        )
                      })}
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[1.75rem] border border-slate-200 bg-[#0f172a] text-white shadow-[0_20px_60px_rgba(15,23,42,0.16)]">
        <CardContent className="space-y-4 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
            Pourquoi TRUCKMI
          </p>
          {pointsFort.map((point) => (
            <div key={point} className="rounded-2xl bg-white/5 px-4 py-3 text-sm text-slate-200">
              {point}
            </div>
          ))}
        </CardContent>
      </Card>
    </aside>
  )
}
