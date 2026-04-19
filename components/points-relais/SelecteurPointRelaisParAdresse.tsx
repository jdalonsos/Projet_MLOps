"use client";
// components/points-relais/SelecteurPointRelaisParAdresse.tsx
// Recherche un point relais par adresse : geocode l'adresse (Nominatim) puis
// charge les 5 points relais La Poste les plus proches via GPS.

import { useRef, useState } from "react";

import { CheckIcon, MapPinIcon, SearchIcon, XIcon } from "lucide-react";

interface Suggestion {
  label: string;
  lat: number;
  lng: number;
}

interface PointRelaisProche {
  id: string;
  nom: string;
  type: string;
  adresse: string;
  ville: string;
  codePostal: string;
  distanceKm: number;
}

interface Props {
  label: string;
  name: string;
  required?: boolean;
}

export function SelecteurPointRelaisParAdresse({ label, name, required = false }: Props) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [relais, setRelais] = useState<PointRelaisProche[]>([]);
  const [selected, setSelected] = useState<PointRelaisProche | null>(null);
  const [isLoadingRelais, setIsLoadingRelais] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  function handleQueryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    setSelected(null);
    setRelais([]);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (val.trim().length < 3) {
      setSuggestions([]);
      setIsSuggestOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/adresses?q=${encodeURIComponent(val.trim())}`);
        const data = (await res.json()) as { suggestions?: Suggestion[] };
        setSuggestions(data.suggestions ?? []);
        setIsSuggestOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  }

  async function handleSelectAdresse(s: Suggestion) {
    setQuery(s.label);
    setSuggestions([]);
    setIsSuggestOpen(false);
    setRelais([]);
    setSelected(null);
    setIsLoadingRelais(true);

    try {
      const res = await fetch(`/api/points-relais?lat=${s.lat}&lng=${s.lng}`);
      const data = (await res.json()) as { pointsRelais?: PointRelaisProche[] };
      setRelais(data.pointsRelais ?? []);
    } catch {
      setRelais([]);
    } finally {
      setIsLoadingRelais(false);
    }
  }

  function handleSelectRelais(point: PointRelaisProche) {
    setSelected(point);
    setRelais([]);
  }

  function handleClear() {
    setQuery("");
    setSuggestions([]);
    setRelais([]);
    setSelected(null);
    setIsSuggestOpen(false);
  }

  return (
    <div ref={containerRef} className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {/* Input hidden portant l'ID sélectionné */}
      <input type="hidden" name={name} value={selected?.id ?? ""} required={required} />

      {/* Champ adresse */}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={handleQueryChange}
          onFocus={() => suggestions.length > 0 && setIsSuggestOpen(true)}
          placeholder="Entrez une adresse pour trouver les relais proches…"
          autoComplete="off"
          className="block w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-9 text-sm placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        />
        {isSearching && (
          <span className="absolute right-9 top-1/2 -translate-y-1/2 text-xs text-slate-400">…</span>
        )}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Suggestions d'adresses */}
      {isSuggestOpen && suggestions.length > 0 && (
        <ul className="rounded-lg border border-slate-200 bg-white shadow-md">
          {suggestions.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  void handleSelectAdresse(s);
                }}
                className="flex w-full items-start gap-2 px-4 py-2.5 text-left text-sm hover:bg-orange-50"
              >
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                <span className="text-slate-700">{s.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Chargement des relais */}
      {isLoadingRelais && (
        <p className="text-xs text-slate-500">Recherche des points relais proches…</p>
      )}

      {/* Liste des relais proches */}
      {relais.length > 0 && !selected && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
          {relais.map((point) => (
            <li key={point.id}>
              <button
                type="button"
                onClick={() => handleSelectRelais(point)}
                className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-orange-50"
              >
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{point.nom}</p>
                  <p className="text-xs text-slate-500">
                    {point.adresse} — {point.codePostal} {point.ville}
                  </p>
                  <p className="text-xs text-slate-400">{point.type}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-orange-500">
                  ~{point.distanceKm.toFixed(1)} km
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Aperçu du point sélectionné */}
      {selected && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
          <div className="flex-1 text-sm">
            <p className="font-medium text-slate-900">{selected.nom}</p>
            <p className="text-xs text-slate-500">
              {selected.adresse} — {selected.codePostal} {selected.ville}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="text-slate-400 hover:text-slate-600"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
