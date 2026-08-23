import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Phone, Globe, X } from 'lucide-react';
import { getImageUrl } from '../utils/helpers';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icons (known issue with Webpack/Vite)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const TYPE_COLORS = {
  RESTAURANT: '#f97316',
  HOTEL: '#8b5cf6',
  CULTURE: '#06b6d4',
  EVENEMENT: '#ec4899',
  LOISIR: '#10b981',
};

function createCustomIcon(type) {
  const color = TYPE_COLORS[type] || '#fff';
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
      <path d="M18 0C8.06 0 0 8.06 0 18C0 31.5 18 44 18 44S36 31.5 36 18C36 8.06 27.94 0 18 0Z" fill="${color}"/>
      <circle cx="18" cy="18" r="8" fill="white" fill-opacity="0.9"/>
    </svg>
  `;
  return L.divIcon({
    html: svgIcon,
    className: '',
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -48],
  });
}

function getPriceSymbol(tarifs) {
  if (!tarifs) return null;
  const numbers = tarifs.match(/\d+/g)?.map(Number) || [];
  if (!numbers.length) return null;
  const avg = numbers.reduce((a, b) => a + b, 0) / numbers.length;
  if (avg < 15) return { symbol: '€', color: '#10b981' };
  if (avg < 30) return { symbol: '€€', color: '#f59e0b' };
  if (avg < 60) return { symbol: '€€€', color: '#f97316' };
  return { symbol: '€€€€', color: '#ef4444' };
}

export default function MapView({ offres, onOffreClick }) {
  const validOffres = offres.filter(o => o.latitude && o.longitude);
  const center = validOffres.length > 0
    ? [validOffres[0].latitude, validOffres[0].longitude]
    : [47.2184, -1.5536]; // Centre de Nantes par défaut

  if (validOffres.length === 0) {
    return (
      <div style={{
        height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'var(--bg-card)', borderRadius: '20px', border: '1px dashed rgba(255,255,255,0.1)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🗺️</div>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 8px 0' }}>Aucun lieu à afficher</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Les lieux n'ont pas de coordonnées GPS disponibles.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Légende */}
      <div style={{
        display: 'flex', gap: '12px', padding: '12px 20px', flexWrap: 'wrap',
        backgroundColor: 'var(--bg-card)', borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: color }} />
            {type}
          </div>
        ))}
        <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          {validOffres.length} lieu{validOffres.length > 1 ? 'x' : ''} sur la carte
        </span>
      </div>

      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '500px', width: '100%', zIndex: 1 }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
        />
        {validOffres.map((offre, i) => {
          const priceInfo = getPriceSymbol(offre.tarifs);
          return (
            <Marker
              key={offre.id || i}
              position={[offre.latitude, offre.longitude]}
              icon={createCustomIcon(offre.type_offre)}
            >
              <Popup minWidth={220}>
                <div style={{ fontFamily: 'inherit' }}>
                  <div style={{
                    height: '100px', backgroundImage: `url(${getImageUrl(offre)})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    borderRadius: '8px', marginBottom: '10px'
                  }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <strong style={{ fontSize: '0.95rem', color: '#111', lineHeight: 1.3, flex: 1 }}>{offre.nom}</strong>
                    {priceInfo && (
                      <span style={{ fontWeight: 700, color: priceInfo.color, fontSize: '0.85rem', marginLeft: '8px' }}>
                        {priceInfo.symbol}
                      </span>
                    )}
                  </div>
                  <p style={{ color: '#666', fontSize: '0.8rem', margin: '4px 0 8px' }}>{offre.ville}</p>
                  {offre.tarifs && (
                    <p style={{ color: '#444', fontSize: '0.8rem', margin: '0 0 8px', background: '#f5f5f5', padding: '6px 8px', borderRadius: '6px' }}>
                      💶 {offre.tarifs}
                    </p>
                  )}
                  {offre.animaux_acceptes && (
                    <span style={{ fontSize: '0.75rem', color: '#666' }}>🐾 Animaux acceptés</span>
                  )}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    {offre.telephone && (
                      <a href={`tel:${offre.telephone}`}
                        style={{ flex: 1, padding: '6px', background: '#f0f0f0', borderRadius: '6px', textDecoration: 'none', color: '#333', fontSize: '0.75rem', textAlign: 'center' }}>
                        📞 Appeler
                      </a>
                    )}
                    <button
                      onClick={() => onOffreClick && onOffreClick(offre)}
                      style={{ flex: 1, padding: '6px', background: '#10b981', borderRadius: '6px', color: '#fff', border: 'none', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>
                      Voir la fiche →
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
