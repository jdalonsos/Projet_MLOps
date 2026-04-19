// components/utilisateurs/AvatarInitiales.tsx
interface AvatarInitialesProps {
  prenom: string;
  nom: string;
  taille?: "sm" | "md" | "lg";
}

const TAILLES = {
  sm: "h-8 w-8 text-sm",
  md: "h-12 w-12 text-base",
  lg: "h-16 w-16 text-xl",
};

export function AvatarInitiales({ prenom, nom, taille = "md" }: AvatarInitialesProps) {
  const initiales = `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-orange-500 font-bold text-white ${TAILLES[taille]}`}
    >
      {initiales}
    </div>
  );
}
