import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

// Police Inter — chargée via next/font pour optimisation automatique
const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'TRUCKMI — Marketplace de transport collaboratif',
  description:
    'Mettez en relation expéditeurs et transporteurs. Envoyez vos colis avec des transporteurs qui ont de la place disponible sur leurs trajets.',
  keywords: ['transport', 'livraison', 'collaboratif', 'expéditeur', 'transporteur', 'trajet'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-white min-h-screen`}>
        {children}
      </body>
    </html>
  )
}
