// components/commun/Card.tsx — Conteneur carte générique
interface CardProps {
  children: React.ReactNode;
  className?: string;
  /** Retire le padding par défaut — utile pour les cartes avec image ou header pleine largeur */
  noPadding?: boolean;
}

export function Card({ children, className = "", noPadding = false }: CardProps) {
  return (
    <div
      className={[
        "rounded-xl bg-white shadow-sm ring-1 ring-slate-200",
        noPadding ? "" : "p-5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className = "" }: CardHeaderProps) {
  return <div className={`border-b border-slate-100 px-5 py-4 ${className}`}>{children}</div>;
}

interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

export function CardBody({ children, className = "" }: CardBodyProps) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
