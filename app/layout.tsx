// app/layout.tsx — Layout racine Next.js
import { Inter } from "next/font/google";

import type { Metadata } from "next";

import { Toaster } from "sonner";

import { ThemeProvider } from "@components/commun/ThemeProvider";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://truckmi.fr";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TRUCKMI — Marketplace de transport collaboratif",
    template: "%s — TRUCKMI",
  },
  description:
    "Trouvez un transporteur de confiance ou rentabilisez vos trajets à vide. Mise en relation expéditeurs et transporteurs en France.",
  openGraph: {
    siteName: "TRUCKMI",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
            {children}
            <Toaster
              position="bottom-right"
              richColors
              closeButton
              toastOptions={{ duration: 4000 }}
            />
          </ThemeProvider>
      </body>
    </html>
  );
}
