// components/utilisateurs/CarteVehicule.tsx
type TypeVehicule = "CAR" | "VAN" | "TRUCK";

interface CarteVehiculeProps {
  marque: string;
  modele: string;
  immatriculation: string;
  type: TypeVehicule;
  poidsMaxKg: number;
  volumeMaxM3: number;
}

const TYPE_CONFIG: Record<TypeVehicule, { emoji: string; label: string }> = {
  CAR: { emoji: "🚗", label: "Voiture" },
  VAN: { emoji: "🚐", label: "Camionnette" },
  TRUCK: { emoji: "🚛", label: "Camion" },
};

export function CarteVehicule({
  marque,
  modele,
  immatriculation,
  type,
  poidsMaxKg,
  volumeMaxM3,
}: CarteVehiculeProps) {
  const config = TYPE_CONFIG[type];
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{config.emoji}</span>
        <div>
          <p className="font-semibold text-slate-800">
            {marque} {modele}
          </p>
          <p className="text-xs text-slate-400">
            {config.label} · {immatriculation}
          </p>
        </div>
      </div>
      <p className="text-sm text-slate-500">
        {poidsMaxKg} kg · {volumeMaxM3} m³
      </p>
    </div>
  );
}
