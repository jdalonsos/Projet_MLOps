import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import 'leaflet/dist/leaflet.css'
import './globals.css'

export const metadata: Metadata = {
  title: 'TRUCKMI | Marketplace de transport collaboratif',
  description:
    'Demonstrateur TRUCKMI en francais avec matching de trajets, reservation, workflow metier et interface logistique interactive.',
  keywords: ['transport', 'livraison', 'collaboratif', 'expediteur', 'transporteur', 'trajet'],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-950 text-slate-50 antialiased">{children}</body>
    </html>
  )
}