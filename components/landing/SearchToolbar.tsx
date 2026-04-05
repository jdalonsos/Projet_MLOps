'use client'

import { ArrowRightLeft, ChevronDown, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ChampRechercheExperience, OptionChampRecherche } from '@/src/logistique/domain/modeles'

interface SearchToolbarProps {
  champOuvertId: string | null
  champs: ChampRechercheExperience[]
  onChoisirOption: (champId: string, option: OptionChampRecherche) => void
  onOuvrirChamp: (champId: string) => void
}

export function SearchToolbar({
  champOuvertId,
  champs,
  onChoisirOption,
  onOuvrirChamp,
}: SearchToolbarProps) {
  const champOuvert = champs.find((champ) => champ.id === champOuvertId) ?? null

  return (
    <div className="rounded-[1.75rem] border-0 bg-white text-slate-950 shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
      <div className="grid gap-3 p-4 md:p-5 lg:grid-cols-[1.15fr_0.12fr_1.15fr_0.8fr_0.8fr_0.95fr]">
        {champs.map((champ) => {
          const emplacement =
            champ.id === 'arrivee'
              ? 'lg:col-start-3 lg:row-start-1'
              : champ.id === 'poids'
                ? 'lg:col-start-4 lg:row-start-1'
                : champ.id === 'volume'
                  ? 'lg:col-start-5 lg:row-start-1'
                  : champ.id === 'service'
                    ? 'lg:col-start-1 lg:row-start-2 lg:col-span-2'
                    : 'lg:col-start-1 lg:row-start-1'

          return (
            <div key={champ.id} className={emplacement}>
              <button
                className={[
                  'flex h-full w-full items-center justify-between rounded-2xl border px-4 py-4 text-left transition',
                  champOuvertId === champ.id
                    ? 'border-[#0a66ff] bg-sky-50 shadow-[0_8px_24px_rgba(10,102,255,0.12)]'
                    : 'border-slate-200 bg-slate-50 hover:border-sky-200 hover:bg-white',
                ].join(' ')}
                onClick={() => onOuvrirChamp(champ.id)}
                type="button"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    {champ.label}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">{champ.valeur}</p>
                  <p className="text-sm text-slate-500">{champ.aide}</p>
                </div>
                <ChevronDown
                  className={[
                    'h-5 w-5 text-slate-400 transition',
                    champOuvertId === champ.id ? 'rotate-180 text-[#0a66ff]' : '',
                  ].join(' ')}
                />
              </button>
            </div>
          )
        })}

        <div className="hidden items-center justify-center lg:flex lg:col-start-2 lg:row-start-1">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-[#0a66ff]">
            <ArrowRightLeft className="h-5 w-5" />
          </div>
        </div>

        <Button className="h-full rounded-2xl bg-[#0a66ff] text-base font-semibold text-white hover:bg-[#0957d8] lg:col-start-6 lg:row-start-1 lg:row-span-2">
          <Search className="mr-2 h-4 w-4" />
          Rechercher
        </Button>
      </div>

      {champOuvert ? (
        <div className="border-t border-slate-100 px-4 pb-4 pt-4 md:px-5">
          <div className="mb-3">
            <p className="text-sm font-semibold text-slate-950">{champOuvert.label}</p>
            <p className="text-sm text-slate-500">{champOuvert.description}</p>
          </div>

          <div className="grid gap-2 md:grid-cols-3">
            {champOuvert.options.map((option) => (
              <button
                key={option.id}
                className={[
                  'rounded-2xl border px-4 py-4 text-left transition',
                  option.selectionnee
                    ? 'border-[#0a66ff] bg-sky-50'
                    : 'border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50',
                ].join(' ')}
                onClick={() => onChoisirOption(champOuvert.id, option)}
                type="button"
              >
                <p className="font-semibold text-slate-950">{option.label}</p>
                <p className="mt-1 text-sm text-slate-500">{option.description}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
