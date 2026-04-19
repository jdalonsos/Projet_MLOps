"use client";
// components/utilisateurs/FormulaireAjoutVehicule.tsx

import { useState } from "react";

import { useRouter } from "next/navigation";

import { Button } from "@components/commun/Button";

import { CATALOGUE_VEHICULES, marquesParType, modelesParMarque } from "@/commun/data/catalogueVehicules";
import type { TypeVehicule } from "@/utilisateurs/domain/Vehicule";

const SELECT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500";

const INPUT_CLASS =
  "mt-1.5 block w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500";

const LABEL_CLASS = "block text-sm font-medium text-slate-700";
const HINT_CLASS = "mt-1 text-xs text-slate-400";

export function FormulaireAjoutVehicule() {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [ouvert, setOuvert] = useState(false);

  // Validation immatriculation
  const [erreurImmat, setErreurImmat] = useState<string | null>(null);

  function validateImmat(val: string) {
    if (val && !/^[A-Z]{2}-\d{3}-[A-Z]{2}$/.test(val)) {
      setErreurImmat("Format attendu : AB-123-CD");
    } else {
      setErreurImmat(null);
    }
  }

  // Sélections en cascade
  const [type, setType] = useState<TypeVehicule | "">("");
  const [marque, setMarque] = useState("");
  const [marqueLibre, setMarqueLibre] = useState(false);
  const [modele, setModele] = useState("");
  const [modeleLibre, setModeleLibre] = useState(false);

  // Capacités (contrôlées pour permettre l'auto-fill)
  const [poidsMaxKg, setPoidsMaxKg] = useState("");
  const [volumeMaxM3, setVolumeMaxM3] = useState("");

  function handleTypeChange(newType: TypeVehicule | "") {
    setType(newType);
    setMarque("");
    setMarqueLibre(false);
    setModele("");
    setModeleLibre(false);
    setPoidsMaxKg("");
    setVolumeMaxM3("");
  }

  function handleMarqueChange(val: string) {
    if (val === "__autre__") {
      setMarqueLibre(true);
      setMarque("");
    } else {
      setMarqueLibre(false);
      setMarque(val);
    }
    setModele("");
    setModeleLibre(false);
    setPoidsMaxKg("");
    setVolumeMaxM3("");
  }

  function handleModeleChange(val: string) {
    if (val === "__autre__") {
      setModeleLibre(true);
      setModele("");
      setPoidsMaxKg("");
      setVolumeMaxM3("");
    } else {
      setModeleLibre(false);
      setModele(val);
      // Auto-fill capacités
      const entree = CATALOGUE_VEHICULES.find(
        (v) => v.type === type && v.marque === marque && v.modele === val,
      );
      if (entree) {
        setPoidsMaxKg(String(entree.poidsMaxKg));
        setVolumeMaxM3(String(entree.volumeM3));
      }
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setSucces(false);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/utilisateurs/vehicules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          marque: marqueLibre ? (formData.get("marqueLibre") as string) : marque,
          modele: modeleLibre ? (formData.get("modeleLibre") as string) : modele,
          immatriculation: formData.get("immatriculation") as string,
          poidsMaxKg: Number(poidsMaxKg),
          volumeMaxM3: Number(volumeMaxM3),
        }),
      });

      const data = (await res.json()) as { id?: string; error?: string };

      if (!res.ok) {
        setErreur(data.error ?? "Une erreur est survenue");
        return;
      }

      setSucces(true);
      handleTypeChange("");
      router.refresh();
    } catch {
      setErreur("Impossible de contacter le serveur");
    } finally {
      setIsLoading(false);
    }
  }

  if (!ouvert) {
    return (
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="w-full rounded-xl border border-dashed border-slate-300 px-4 py-3 text-left text-sm font-medium text-slate-500 hover:border-orange-400 hover:text-orange-500"
      >
        + Ajouter un véhicule
      </button>
    );
  }

  const marques = type ? marquesParType(type) : [];
  const modeles = type && marque && !marqueLibre ? modelesParMarque(type, marque) : [];

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Nouveau véhicule</h3>
        <button
          type="button"
          onClick={() => {
            setOuvert(false);
            setErreur(null);
            setSucces(false);
            handleTypeChange("");
          }}
          className="text-xs text-slate-400 hover:text-slate-600"
        >
          Annuler
        </button>
      </div>

      {succes ? (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          Véhicule ajouté avec succès ✓
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type */}
          <div>
            <label htmlFor="type" className={LABEL_CLASS}>
              Type
            </label>
            <select
              id="type"
              name="type"
              required
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as TypeVehicule | "")}
              className={SELECT_CLASS}
            >
              <option value="">Sélectionner...</option>
              <option value="CAR">🚗 Voiture</option>
              <option value="VAN">🚐 Camionnette</option>
              <option value="TRUCK">🚛 Camion</option>
            </select>
          </div>

          {/* Marque + Modèle */}
          <div className="grid grid-cols-2 gap-3">
            {/* Marque */}
            <div>
              <label htmlFor="marque" className={LABEL_CLASS}>
                Marque
              </label>
              {marqueLibre ? (
                <input
                  id="marque"
                  name="marqueLibre"
                  type="text"
                  required
                  placeholder="Autre marque"
                  className={INPUT_CLASS}
                />
              ) : (
                <select
                  id="marque"
                  name="marque"
                  required
                  value={marque}
                  disabled={!type}
                  onChange={(e) => handleMarqueChange(e.target.value)}
                  className={SELECT_CLASS}
                >
                  <option value="">Sélectionner...</option>
                  {marques.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value="__autre__">Autre...</option>
                </select>
              )}
            </div>

            {/* Modèle */}
            <div>
              <label htmlFor="modele" className={LABEL_CLASS}>
                Modèle
              </label>
              {modeleLibre || marqueLibre ? (
                <input
                  id="modele"
                  name="modeleLibre"
                  type="text"
                  required
                  placeholder="Autre modèle"
                  className={INPUT_CLASS}
                />
              ) : (
                <select
                  id="modele"
                  name="modele"
                  required
                  value={modele}
                  disabled={!marque}
                  onChange={(e) => handleModeleChange(e.target.value)}
                  className={SELECT_CLASS}
                >
                  <option value="">Sélectionner...</option>
                  {modeles.map((v) => (
                    <option key={v.modele} value={v.modele}>
                      {v.modele}
                    </option>
                  ))}
                  <option value="__autre__">Autre...</option>
                </select>
              )}
            </div>
          </div>

          {/* Immatriculation */}
          <div>
            <label htmlFor="immatriculation" className={LABEL_CLASS}>
              Immatriculation
            </label>
            <input
              id="immatriculation"
              name="immatriculation"
              type="text"
              required
              placeholder="AB-123-CD"
              onBlur={(e) => validateImmat(e.target.value)}
              onChange={(e) => { if (erreurImmat) validateImmat(e.target.value); }}
              className={`${INPUT_CLASS} ${erreurImmat ? "border-red-400 focus:border-red-500 focus:ring-red-500" : ""}`}
            />
            {erreurImmat && <p className="mt-1 text-xs text-red-500">{erreurImmat}</p>}
          </div>

          {/* Capacités — auto-remplies si modèle catalogue, modifiables */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="poidsMaxKg" className={LABEL_CLASS}>
                Poids max (kg)
              </label>
              <input
                id="poidsMaxKg"
                name="poidsMaxKg"
                type="number"
                min="1"
                required
                value={poidsMaxKg}
                onChange={(e) => setPoidsMaxKg(e.target.value)}
                className={INPUT_CLASS}
              />
              <p className={HINT_CLASS}>Valeur estimée — à ajuster si votre véhicule est aménagé</p>
            </div>
            <div>
              <label htmlFor="volumeMaxM3" className={LABEL_CLASS}>
                Volume max (m³)
              </label>
              <input
                id="volumeMaxM3"
                name="volumeMaxM3"
                type="number"
                min="0.1"
                step="0.1"
                required
                value={volumeMaxM3}
                onChange={(e) => setVolumeMaxM3(e.target.value)}
                className={INPUT_CLASS}
              />
              <p className={HINT_CLASS}>Valeur estimée — à ajuster si votre véhicule est aménagé</p>
            </div>
          </div>

          {erreur && <p className="text-sm text-red-600">{erreur}</p>}
          <Button type="submit" isLoading={isLoading} className="w-full">
            Ajouter le véhicule
          </Button>
        </form>
      )}
    </div>
  );
}
