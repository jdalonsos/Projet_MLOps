// components/commun/StatusBadge.tsx — Badge de statut universel (Booking + Trip + ShipmentRequest)
import type { AnyStatus } from "@/commun/domain/types";

// AnyStatus = "PENDING"|"ACCEPTED"|"REFUSED"|"CANCELLED"|"DELIVERED"|"OPEN"|"FULL"|"DONE"|"MATCHED"
const CONFIG: Record<AnyStatus, { label: string; classes: string }> = {
  // ── Booking ──
  PENDING: {
    label: "En attente",
    classes: "bg-amber-100 text-amber-800 border border-amber-200",
  },
  ACCEPTED: {
    label: "Acceptée",
    classes: "bg-green-100 text-green-800 border border-green-200",
  },
  REFUSED: {
    label: "Refusée",
    classes: "bg-red-100 text-red-800 border border-red-200",
  },
  DELIVERED: {
    label: "Livré",
    classes: "bg-blue-100 text-blue-800 border border-blue-200",
  },
  // ── Partagé Booking + Trip + Shipment ──
  CANCELLED: {
    label: "Annulé",
    classes: "bg-slate-100 text-slate-600 border border-slate-200",
  },
  // ── Trip + Shipment ──
  OPEN: {
    label: "Disponible",
    classes: "bg-orange-100 text-orange-700 border border-orange-200",
  },
  DONE: {
    label: "Terminé",
    classes: "bg-slate-100 text-slate-500 border border-slate-200",
  },
  // ── Trip uniquement ──
  FULL: {
    label: "Complet",
    classes: "bg-slate-100 text-slate-600 border border-slate-200",
  },
  // ── Shipment uniquement ──
  MATCHED: {
    label: "Matchée",
    classes: "bg-green-100 text-green-800 border border-green-200",
  },
};

interface StatusBadgeProps {
  status: AnyStatus;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const config = CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.classes} ${className}`}
    >
      {config.label}
    </span>
  );
}
