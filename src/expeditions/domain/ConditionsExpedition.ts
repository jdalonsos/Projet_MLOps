// src/expeditions/domain/ConditionsExpedition.ts
// Liste exhaustive des matières interdites au transport collaboratif TRUCKMI

export const MATIERES_INTERDITES = [
  { id: "explosifs",    libelle: "Explosifs, munitions, pétards et artifices" },
  { id: "armes",        libelle: "Armes à feu, armes blanches et leurs pièces détachées" },
  { id: "stupefiants",  libelle: "Produits stupéfiants, substances psychotropes et précurseurs" },
  { id: "inflammables", libelle: "Liquides et gaz inflammables (essence, GPL, solvants, aérosols sous pression)" },
  { id: "corrosifs",    libelle: "Matières corrosives (acides concentrés, bases fortes, mercure)" },
  { id: "radioactifs",  libelle: "Matières radioactives et déchets nucléaires" },
  { id: "toxiques",     libelle: "Substances toxiques, pesticides et matières infectieuses" },
  { id: "animaux",      libelle: "Animaux vivants" },
  { id: "dechets",      libelle: "Déchets dangereux (huiles usagées, batteries lithium endommagées)" },
  { id: "contrefacon",  libelle: "Contrefaçons, faux billets et documents falsifiés" },
  { id: "illicites",    libelle: "Toute marchandise dont la vente ou le transport est illégal en France" },
] as const;

export type MatièreInterdite = (typeof MATIERES_INTERDITES)[number];
