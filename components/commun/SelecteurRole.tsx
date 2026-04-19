"use client";
// components/commun/SelecteurRole.tsx — Sélecteur de rôle par cartes cliquables
import { useState } from "react";

import { PackageIcon, RepeatIcon, TruckIcon } from "lucide-react";

type Role = "SENDER" | "CARRIER" | "BOTH";

interface RoleOption {
  value: Role;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const OPTIONS: RoleOption[] = [
  {
    value: "SENDER",
    label: "Expéditeur",
    description: "Vous avez des colis à envoyer",
    icon: <PackageIcon className="h-6 w-6" />,
  },
  {
    value: "CARRIER",
    label: "Transporteur",
    description: "Vous effectuez des trajets et pouvez transporter des colis",
    icon: <TruckIcon className="h-6 w-6" />,
  },
  {
    value: "BOTH",
    label: "Les deux",
    description: "Vous faites les deux selon les situations",
    icon: <RepeatIcon className="h-6 w-6" />,
  },
];

interface SelecteurRoleProps {
  /** Valeur initiale */
  defaultValue?: Role;
  /** Erreur de validation à afficher */
  erreur?: string;
}

export function SelecteurRole({ defaultValue, erreur }: SelecteurRoleProps) {
  const [selected, setSelected] = useState<Role | undefined>(defaultValue);

  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium text-slate-700">Je suis...</legend>
      <div className="grid grid-cols-3 gap-3">
        {OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          return (
            <label
              key={option.value}
              className={[
                "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-colors",
                isSelected
                  ? "border-orange-500 bg-orange-50 text-orange-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
              ].join(" ")}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                required
                checked={isSelected}
                onChange={() => setSelected(option.value)}
                className="sr-only"
              />
              <span className={isSelected ? "text-orange-500" : "text-slate-400"}>
                {option.icon}
              </span>
              <span className="text-xs font-semibold">{option.label}</span>
              <span className="text-xs leading-tight opacity-75">{option.description}</span>
            </label>
          );
        })}
      </div>
      {erreur && <p className="mt-1.5 text-sm text-red-600">{erreur}</p>}
    </fieldset>
  );
}
