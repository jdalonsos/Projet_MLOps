// Types TypeScript globaux partagés entre tous les contextes métier

export type BookingStatus = "PENDING" | "ACCEPTED" | "REFUSED" | "CANCELLED" | "DELIVERED";

export type TripStatus = "OPEN" | "FULL" | "DONE" | "CANCELLED";

export type ShipmentStatus = "OPEN" | "MATCHED" | "DONE" | "CANCELLED";

/** Union de tous les statuts applicatifs */
export type AnyStatus = BookingStatus | TripStatus | ShipmentStatus;
