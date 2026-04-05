'use client'

import { Clock3, Package2, Sparkles, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FilterSidebar } from '@/components/landing/FilterSidebar'
import { MapBoard } from '@/components/landing/MapBoard'
import { OfferCard } from '@/components/landing/OfferCard'
import { SearchToolbar } from '@/components/landing/SearchToolbar'
import type { ExperienceMarketplace, OptionChampRecherche } from '@/src/logistique/domain/modeles'

interface MarketplaceExperienceProps {
  experience: ExperienceMarketplace
}

export function MarketplaceExperience({ experience }: MarketplaceExperienceProps) {
  const [champOuvertId, setChampOuvertId] = useState<string | null>('depart')
  const [filtresActifs, setFiltresActifs] = useState<string[]>([])
  const [sectionOuverteId, setSectionOuverteId] = useState<string>(experience.filtres[0]?.id ?? '')
  const [activeOfferId, setActiveOfferId] = useState<string | null>(experience.selectionParDefaut)
  const [champs, setChamps] = useState(experience.recherche)

  const poidsSelectionne = champs.find((champ) => champ.id === 'poids')?.optionSelectionnee.poidsKg ?? 0
  const volumeSelectionne = champs.find((champ) => champ.id === 'volume')?.optionSelectionnee.volumeM3 ?? 0
  const serviceSelectionne = champs.find((champ) => champ.id === 'service')?.optionSelectionnee.filtreId

  const filtresComposes = serviceSelectionne
    ? Array.from(new Set([...filtresActifs, serviceSelectionne]))
    : filtresActifs

  const offresFiltrees = experience.offres.filter((offre) => {
    const poidsOk = offre.capaciteKg >= poidsSelectionne
    const volumeOk = offre.volumeM3 >= volumeSelectionne
    const filtresOk =
      filtresComposes.length === 0 || filtresComposes.every((filtreId) => offre.tags.includes(filtreId))

    return poidsOk && volumeOk && filtresOk
  })

  useEffect(() => {
    if (!offresFiltrees.some((offre) => offre.id === activeOfferId)) {
      setActiveOfferId(offresFiltrees[0]?.id ?? null)
    }
  }, [activeOfferId, offresFiltrees])

  function choisirOption(champId: string, option: OptionChampRecherche) {
    setChamps((previous) =>
      previous.map((champ) =>
        champ.id === champId
          ? {
              ...champ,
              valeur: option.label,
              optionSelectionnee: option,
              options: champ.options.map((item) => ({
                ...item,
                selectionnee: item.id === option.id,
              })),
            }
          : champ
      )
    )
    setChampOuvertId(null)
  }

  function basculerFiltre(filtreId: string) {
    setFiltresActifs((previous) =>
      previous.includes(filtreId) ? previous.filter((item) => item !== filtreId) : [...previous, filtreId]
    )
  }

  const offreActive = offresFiltrees.find((offre) => offre.id === activeOfferId) ?? null
  const resumeTrajet = `${champs[0]?.valeur ?? ''} -> ${champs[1]?.valeur ?? ''}`

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f3f7ff_0%,#eef4ff_34%,#f8fafc_100%)]">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-full border border-sky-100 bg-white/90 px-5 py-3 shadow-[0_10px_40px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0a66ff] text-lg font-bold text-white">
              TM
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-950">TRUCKMI</p>
              <p className="text-sm text-slate-500">Plateforme logistique collaborative pour colis et lots</p>
            </div>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 lg:flex">
            <a href="#offres" className="transition hover:text-[#0a66ff]">Offres</a>
            <a href="#carte" className="transition hover:text-[#0a66ff]">Carte</a>
            <a href="#transporteurs" className="transition hover:text-[#0a66ff]">Transporteurs</a>
          </nav>

          <div className="flex items-center gap-3">
            <Button variant="outline" className="rounded-full border-slate-200 bg-white">Publier un trajet</Button>
            <Button className="rounded-full bg-[#0a66ff] text-white hover:bg-[#0957d8]">Deposer mon colis</Button>
          </div>
        </header>

        <section className="rounded-[2rem] bg-[radial-gradient(circle_at_top_left,#3b82f6_0%,#0a66ff_36%,#0f172a_100%)] p-8 text-white shadow-[0_40px_90px_rgba(10,102,255,0.25)]">
          <div className="mb-6 flex flex-wrap gap-3">
            <Badge className="rounded-full bg-white/12 px-4 py-1 text-white hover:bg-white/12">Colis, palettes, lots pros</Badge>
            <Badge className="rounded-full bg-emerald-400/15 px-4 py-1 text-emerald-100 hover:bg-emerald-400/15">Carte navigable incluse</Badge>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
              TRUCKMI organise vos expeditions autour d une vraie recherche logistique, pas d un simple listing.
            </h1>
            <p className="text-lg text-blue-100">
              Depart, arrivee, poids, volume et service ouvrent leurs options au clic. Ensuite, vous comparez plusieurs offres et vous naviguez sur une vraie carte.
            </p>
          </div>

          <div className="mt-8">
            <SearchToolbar
              champOuvertId={champOuvertId}
              champs={champs}
              onChoisirOption={choisirOption}
              onOuvrirChamp={setChampOuvertId}
            />
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-[1.5rem] bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-sm uppercase tracking-[0.18em] text-blue-100">Trajet actif</p>
              <p className="mt-2 text-xl font-semibold text-white">{resumeTrajet}</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-sm uppercase tracking-[0.18em] text-blue-100">Meilleure offre</p>
              <p className="mt-2 flex items-center gap-2 text-xl font-semibold text-white">
                <Sparkles className="h-5 w-5 text-amber-300" />
                {offreActive ? offreActive.prixAffiche : 'Aucune offre'}
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-sm uppercase tracking-[0.18em] text-blue-100">Capacite visee</p>
              <p className="mt-2 flex items-center gap-2 text-xl font-semibold text-white">
                <Truck className="h-5 w-5 text-cyan-200" />
                {champs.find((champ) => champ.id === 'poids')?.valeur} · {champs.find((champ) => champ.id === 'volume')?.valeur}
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <FilterSidebar
            filtresActifs={filtresActifs}
            onBasculerFiltre={basculerFiltre}
            onOuvrirSection={setSectionOuverteId}
            pointsFort={experience.pointsFort}
            sectionOuverteId={sectionOuverteId}
            sections={experience.filtres}
          />

          <section className="space-y-4">
            <div id="carte">
              <MapBoard activeOfferId={activeOfferId} offres={offresFiltrees} onSelectOffer={setActiveOfferId} />
            </div>

            <div id="offres" className="flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] border border-slate-200 bg-white px-5 py-4 shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">Offres disponibles</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">{offresFiltrees.length} solutions pour {resumeTrajet}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge className="rounded-full bg-sky-50 px-4 py-1 text-[#0a66ff] hover:bg-sky-50">
                  <Clock3 className="mr-1 h-3.5 w-3.5" />
                  {offreActive ? offreActive.delaiAffiche : 'Aucune offre'}
                </Badge>
                <Badge className="rounded-full bg-orange-50 px-4 py-1 text-orange-700 hover:bg-orange-50">
                  <Package2 className="mr-1 h-3.5 w-3.5" />
                  Colis de {champs.find((champ) => champ.id === 'poids')?.valeur}
                </Badge>
              </div>
            </div>

            {offresFiltrees.length === 0 ? (
              <Card className="rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.08)]">
                <CardContent className="p-6 text-sm text-slate-500">
                  Aucun transporteur fictif ne correspond a cette combinaison. Ouvrez les filtres ou changez le poids ou le service pour voir d autres options.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {offresFiltrees.map((offre) => (
                  <OfferCard
                    key={offre.id}
                    active={offre.id === activeOfferId}
                    offre={offre}
                    onSelect={() => setActiveOfferId(offre.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </section>

        <section
          id="transporteurs"
          className="grid gap-4 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] md:grid-cols-4"
        >
          {experience.stats.map((stat) => (
            <div key={stat.label} className="rounded-[1.5rem] bg-[linear-gradient(180deg,#f8fbff_0%,#eff6ff_100%)] px-5 py-5">
              <p className="text-3xl font-semibold text-slate-950">{stat.valeur}</p>
              <p className="mt-2 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </section>
      </section>
    </main>
  )
}