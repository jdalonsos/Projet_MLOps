"use client";
// components/points-relais/SelecteurPointRelais.tsx
// Sélecteur de point relais La Poste — recherche par ville ou CP, sélection avec aperçu

import { useEffect, useRef, useState } from "react";

import { MapPinIcon, SearchIcon, XIcon } from "lucide-react";

interface PointRelaisResume {
  id: string;
  nom: string;
  type: string;
  adresse: string;
  ville: string;
  codePostal: string;
}

interface Props {
  label: string;
  // name utilisé pour l'input hidden (valeur = id du point relais)
  name: string;
  required?: boolean;
}

export function SelecteurPointRelais({ label, name, required = false }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PointRelaisResume[]>([]);
  const [selected, setSelected] = useState<PointRelaisResume | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fermer le menu si clic en dehors
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleQueryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    setSelected(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (val.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/points-relais?q=${encodeURIComponent(val.trim())}`);
        const data = (await res.json()) as { pointsRelais?: PointRelaisResume[] };
        setResults(data.pointsRelais ?? []);
        setIsOpen(true);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }

  function handleSelect(point: PointRelaisResume) {
    setSelected(point);
    setQuery(point.nom);
    setIsOpen(false);
    setResults([]);
  }

  function handleClear() {
    setSelected(null);
    setQuery("");
    setResults([]);
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {/* Input hidden qui envoie l'ID au formulaire */}
      <input type="hidden" name={name} value={selected?.id ?? ""} required={required} />

      <div className="relative mt-1.5">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={handleQueryChange}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Ville ou code postal..."
          autoComplete="off"
          className="block w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        />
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

      {/* Dropdown résultats */}
      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
          {isLoading ? (
            <p className="px-4 py-3 text-sm text-slate-500">Recherche en cours...</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-slate-500">Aucun point relais trouvé.</p>
          ) : (
            <ul className="max-h-64 overflow-y-auto divide-y divide-slate-100">
              {results.map((point) => (
                <li key={point.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(point)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-orange-50"
                  >
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{point.nom}</p>
                      <p className="text-xs text-slate-500">
                        {point.adresse} — {point.codePostal} {point.ville}
                      </p>
                      <p className="text-xs text-slate-400">{point.type}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Aperçu du point sélectionné */}
      {selected && (
        <div className="mt-2 flex items-start gap-2 rounded-lg bg-orange-50 px-3 py-2">
          <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
          <div className="text-xs text-slate-700">
            <span className="font-medium">{selected.nom}</span>
            <br />
            {selected.adresse} — {selected.codePostal} {selected.ville}
          </div>
        </div>
      )}
    </div>
  );
}
