'use client'

import { useEffect } from 'react'
import type { LatLngExpression } from 'leaflet'
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import type { OffreExperience } from '@/src/logistique/domain/modeles'

interface RouteMapProps {
  offre: OffreExperience
}

function couleurRoute(offreId: string) {
  if (offreId === 'offre-1') {
    return '#0a66ff'
  }

  if (offreId === 'offre-2') {
    return '#0f766e'
  }

  return '#ea580c'
}

function AjusterVue({ positions }: { positions: LatLngExpression[] }) {
  const map = useMap()

  useEffect(() => {
    if (positions.length === 0) {
      return
    }

    map.fitBounds(positions.map((position) => position as [number, number]), {
      padding: [36, 36],
    })
  }, [map, positions])

  return null
}

export function RouteMap({ offre }: RouteMapProps) {
  const positions = offre.trace.map((point) => [point.latitude, point.longitude] as [number, number])
  const couleur = couleurRoute(offre.id)
  const depart = positions[0]
  const arrivee = positions[positions.length - 1]
  const etapesIntermediaires = positions.slice(1, -1)

  return (
    <MapContainer center={depart} className="h-[520px] w-full" scrollWheelZoom zoom={7}>
      <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <AjusterVue positions={positions} />

      <Polyline
        pathOptions={{ color: couleur, lineCap: 'round', lineJoin: 'round', opacity: 0.9, weight: 6 }}
        positions={positions}
      />

      {etapesIntermediaires.map((position, index) => (
        <CircleMarker
          key={`${offre.id}-etape-${index}`}
          center={position}
          pathOptions={{ color: '#ffffff', fillColor: couleur, fillOpacity: 1, weight: 3 }}
          radius={7}
        >
          <Popup>
            Etape intermediaire {index + 1}<br />
            {offre.transporteur}
          </Popup>
        </CircleMarker>
      ))}

      <CircleMarker
        center={depart}
        pathOptions={{ color: '#ffffff', fillColor: '#16a34a', fillOpacity: 1, weight: 4 }}
        radius={10}
      >
        <Popup>
          Depart: {offre.depart}<br />
          {offre.heureDepart}
        </Popup>
      </CircleMarker>

      <CircleMarker
        center={arrivee}
        pathOptions={{ color: '#ffffff', fillColor: '#dc2626', fillOpacity: 1, weight: 4 }}
        radius={10}
      >
        <Popup>
          Arrivee: {offre.arrivee}<br />
          {offre.heureArrivee}
        </Popup>
      </CircleMarker>
    </MapContainer>
  )
}