// prisma/seed.ts
// 1. Importe le CSV La Poste → table points_relais
// 2. Crée des comptes de test (utilisateurs, véhicules, trajets, expéditions)
// Usage : npx prisma db seed

import fs from "fs";
import path from "path";

import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";
import { parse } from "csv-parse/sync";

const prisma = new PrismaClient();

// ─── Supabase admin (pour créer les comptes auth) ─────────────────────────────

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ─── CSV La Poste ─────────────────────────────────────────────────────────────

interface LigneCSV {
  "#Identifiant_A": string;
  "Libellé_du_site": string;
  "Caractéristique_du_site": string;
  Adresse: string;
  "Complément_d_adresse": string;
  Lieu_dit: string;
  Code_postal: string;
  "Localité": string;
  Code_INSEE: string;
  Pays: string;
  Latitude: string;
  Longitude: string;
  [key: string]: string;
}

function padCodePostal(cp: string): string {
  return cp.trim().padStart(5, "0");
}

async function importerPointsRelais() {
  const csvPath = path.join(__dirname, "data", "points-relais.csv");
  if (!fs.existsSync(csvPath)) {
    console.log("⚠️  CSV points relais absent — import ignoré.");
    return;
  }

  const contenu = fs.readFileSync(csvPath, "latin1");
  const lignes = parse(contenu, {
    delimiter: ";",
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as LigneCSV[];

  const valides = lignes.filter((l) => {
    const lat = parseFloat(l.Latitude);
    const lng = parseFloat(l.Longitude);
    return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
  });

  console.log(`📦 ${valides.length} points relais à importer...`);
  const TAILLE_LOT = 500;
  let importes = 0;

  for (let i = 0; i < valides.length; i += TAILLE_LOT) {
    const lot = valides.slice(i, i + TAILLE_LOT);
    await prisma.pointRelais.createMany({
      data: lot.map((l) => ({
        idSource: l["#Identifiant_A"].trim(),
        nom: l["Libellé_du_site"]?.trim() || l["Localité"]?.trim() || "Point relais",
        type: l["Caractéristique_du_site"]?.trim() || "Point relais",
        adresse: l.Adresse.trim(),
        complement: l["Complément_d_adresse"]?.trim() || l.Lieu_dit?.trim() || null,
        ville: l["Localité"].trim(),
        codePostal: padCodePostal(l.Code_postal),
        codeInsee: l.Code_INSEE?.trim() ? padCodePostal(l.Code_INSEE) : null,
        lat: parseFloat(l.Latitude),
        lng: parseFloat(l.Longitude),
      })),
      skipDuplicates: true,
    });
    importes += lot.length;
    process.stdout.write(`\r   Progression : ${importes}/${valides.length}`);
  }
  console.log(`\n✅ ${importes} points relais importés.`);
}

// ─── Création d'un compte Supabase Auth + User Prisma ─────────────────────────

async function creerUtilisateur(opts: {
  email: string;
  password: string;
  prenom: string;
  nom: string;
  role: "SENDER" | "CARRIER" | "BOTH";
}): Promise<string> {
  // Vérifie si le compte existe déjà dans Prisma
  const existant = await prisma.user.findUnique({ where: { email: opts.email } });
  if (existant) {
    console.log(`   ↩  ${opts.email} déjà en base — ignoré`);
    return existant.id;
  }

  // Crée le compte Supabase Auth
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: opts.email,
    password: opts.password,
    email_confirm: true,
  });

  if (error || !data.user) {
    // Si le compte auth existe déjà, on le récupère
    const { data: list } = await supabaseAdmin.auth.admin.listUsers();
    const found = list?.users.find((u) => u.email === opts.email);
    if (!found) throw new Error(`Impossible de créer ${opts.email} : ${error?.message}`);
    const user = await prisma.user.create({
      data: { id: found.id, email: opts.email, firstName: opts.prenom, lastName: opts.nom, role: opts.role },
    });
    return user.id;
  }

  const user = await prisma.user.create({
    data: { id: data.user.id, email: opts.email, firstName: opts.prenom, lastName: opts.nom, role: opts.role },
  });
  return user.id;
}

// ─── Seed données de test ─────────────────────────────────────────────────────

async function seederDonneesTest() {
  console.log("\n👤 Création des utilisateurs de test...");

  const [idJean, idMarie, idPierre, idSophie, idAlex] = await Promise.all([
    creerUtilisateur({ email: "transporteur1@test.com", password: "Test1234!", prenom: "Jean",   nom: "Dupont",  role: "CARRIER" }),
    creerUtilisateur({ email: "transporteur2@test.com", password: "Test1234!", prenom: "Marie",  nom: "Martin",  role: "CARRIER" }),
    creerUtilisateur({ email: "expediteur1@test.com",   password: "Test1234!", prenom: "Pierre", nom: "Bernard", role: "SENDER"  }),
    creerUtilisateur({ email: "expediteur2@test.com",   password: "Test1234!", prenom: "Sophie", nom: "Leclerc", role: "SENDER"  }),
    creerUtilisateur({ email: "les-deux@test.com",      password: "Test1234!", prenom: "Alex",   nom: "Moreau",  role: "BOTH"    }),
  ]);
  console.log("   ✓ 5 utilisateurs prêts");

  // ── Véhicules — upsert sur la plaque pour être idempotent ───────────────────
  console.log("🚐 Création des véhicules...");

  const [vJean, vMarie, vAlex] = await Promise.all([
    prisma.vehicle.upsert({ where: { licensePlate: "AB-123-CD" }, update: {}, create: { ownerId: idJean,  type: "VAN",   brand: "Renault",  model: "Master",   licensePlate: "AB-123-CD", maxWeightKg: 1200, maxVolumeM3: 10  } }),
    prisma.vehicle.upsert({ where: { licensePlate: "EF-456-GH" }, update: {}, create: { ownerId: idMarie, type: "TRUCK", brand: "Mercedes", model: "Sprinter",  licensePlate: "EF-456-GH", maxWeightKg: 3500, maxVolumeM3: 20  } }),
    prisma.vehicle.upsert({ where: { licensePlate: "IJ-789-KL" }, update: {}, create: { ownerId: idAlex,  type: "CAR",   brand: "Peugeot",  model: "308",        licensePlate: "IJ-789-KL", maxWeightKg: 400,  maxVolumeM3: 0.5 } }),
  ]);
  const idVehiculeJean = vJean.id;
  const idVehiculeMarie = vMarie.id;
  const idVehiculeAlex = vAlex.id;
  console.log("   ✓ Véhicules prêts");

  // ── Trajets ──────────────────────────────────────────────────────────────────
  console.log("🗺  Création des trajets...");

  const trajetsExistants = await prisma.trip.count({ where: { carrierId: { in: [idJean, idMarie, idAlex] } } });

  if (trajetsExistants > 0) {
    console.log("   ↩  Trajets déjà en base — ignorés");
  } else {
    const j = (n: number) => new Date(Date.now() + n * 86_400_000); // +n jours

    await prisma.trip.createMany({
      data: [
        { carrierId: idJean,  vehicleId: idVehiculeJean,  cityFrom: "Paris",     cityTo: "Lyon",      date: j(7),  availableKg: 800,  availableM3: 7,   priceEuros: 80,  description: "Trajet régulier Paris–Lyon, départ le matin.",      status: "OPEN" },
        { carrierId: idJean,  vehicleId: idVehiculeJean,  cityFrom: "Lyon",      cityTo: "Marseille", date: j(14), availableKg: 600,  availableM3: 5,   priceEuros: 60,  description: "Retour Lyon–Marseille, quelques places disponibles.", status: "OPEN" },
        { carrierId: idMarie, vehicleId: idVehiculeMarie, cityFrom: "Paris",     cityTo: "Bordeaux",  date: j(5),  availableKg: 2000, availableM3: 15,  priceEuros: 120, description: "Grand volume possible, camion 20 m³.",                status: "OPEN" },
        { carrierId: idMarie, vehicleId: idVehiculeMarie, cityFrom: "Bordeaux",  cityTo: "Paris",     date: j(12), availableKg: 2500, availableM3: 18,  priceEuros: 130, description: "Retour Bordeaux–Paris à vide, tarif avantageux.",     status: "OPEN" },
        { carrierId: idMarie, vehicleId: idVehiculeMarie, cityFrom: "Paris",     cityTo: "Lille",     date: j(3),  availableKg: 1500, availableM3: 12,  priceEuros: 70,  description: "Trajet Paris–Lille, livraison rapide.",               status: "OPEN" },
        { carrierId: idAlex,  vehicleId: idVehiculeAlex,  cityFrom: "Lyon",      cityTo: "Grenoble",  date: j(4),  availableKg: 250,  availableM3: 0.4, priceEuros: 25,  description: "Petits colis uniquement.",                           status: "OPEN" },
      ],
    });
    console.log("   ✓ 6 trajets créés");
  }

  // ── Points relais pour les expéditions de test ────────────────────────────────
  const relaisParis = await prisma.pointRelais.findFirst({ where: { ville: { contains: "PARIS", mode: "insensitive" } } });
  const relaisLyon  = await prisma.pointRelais.findFirst({ where: { ville: { contains: "LYON",  mode: "insensitive" } } });

  // ── Expéditions (ShipmentRequests) ───────────────────────────────────────────
  console.log("📦 Création des expéditions...");

  const expeditionsExistantes = await prisma.shipmentRequest.count({ where: { senderId: { in: [idPierre, idSophie, idAlex] } } });

  if (expeditionsExistantes > 0) {
    console.log("   ↩  Expéditions déjà en base — ignorées");
  } else {
    const j = (n: number) => new Date(Date.now() + n * 86_400_000);

    await prisma.shipmentRequest.createMany({
      data: [
        // Pierre — main propre
        { senderId: idPierre, cityFrom: "Paris", cityTo: "Lyon",     date: j(7),  weightKg: 15,  volumeM3: 0.1, description: "[Colis] Carton de livres",              modeRemise: "MAIN_PROPRE",  modeLivraison: "MAIN_PROPRE",  status: "OPEN" },
        // Pierre — point relais départ et arrivée
        { senderId: idPierre, cityFrom: "Lyon",  cityTo: "Marseille", date: j(14), weightKg: 5,   volumeM3: 0.05, description: "[Colis] Vêtements",                   modeRemise: "POINT_RELAIS", pointRelaisRemiseId: relaisLyon?.id  ?? null, modeLivraison: "MAIN_PROPRE", status: "OPEN" },
        // Sophie — main propre
        { senderId: idSophie, cityFrom: "Paris", cityTo: "Bordeaux",  date: j(5),  weightKg: 30,  volumeM3: 0.3, description: "[Meubles] Petite table basse",           modeRemise: "MAIN_PROPRE",  modeLivraison: "MAIN_PROPRE",  status: "OPEN" },
        // Sophie — avec point relais livraison
        { senderId: idSophie, cityFrom: "Paris", cityTo: "Lyon",      date: j(8),  weightKg: 8,   volumeM3: 0.08, description: "[Colis] Matériel informatique fragile", modeRemise: "POINT_RELAIS", pointRelaisRemiseId: relaisParis?.id ?? null, modeLivraison: "POINT_RELAIS", pointRelaisLivraisonId: relaisLyon?.id ?? null, status: "OPEN" },
        // Alex (BOTH) — en tant qu'expéditeur
        { senderId: idAlex,   cityFrom: "Lyon",  cityTo: "Grenoble",  date: j(4),  weightKg: 2,   volumeM3: 0.02, description: "[Colis] Petit colis urgent",             modeRemise: "MAIN_PROPRE",  modeLivraison: "MAIN_PROPRE",  status: "OPEN" },
      ],
    });
    console.log("   ✓ 5 expéditions créées");
  }

  console.log("\n✅ Données de test prêtes !");
  console.log("\n📋 Comptes disponibles (mot de passe : Test1234!) :");
  console.log("   transporteur1@test.com — Jean Dupont   (CARRIER)");
  console.log("   transporteur2@test.com — Marie Martin  (CARRIER)");
  console.log("   expediteur1@test.com   — Pierre Bernard (SENDER)");
  console.log("   expediteur2@test.com   — Sophie Leclerc (SENDER)");
  console.log("   les-deux@test.com      — Alex Moreau   (BOTH)");
}

// ─── Point d'entrée ───────────────────────────────────────────────────────────

async function main() {
  await importerPointsRelais();
  await seederDonneesTest();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
