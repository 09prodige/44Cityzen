import React, { useState } from 'react';
import { X, MapPin, Phone, Globe, CalendarDays, CheckCircle, Clock, Sparkles } from 'lucide-react';
import PlanModal from './PlanModal';
import { useProgramme } from '../context/ProgrammeContext';
import { getImageUrl, extractTarifInfo } from '../utils/helpers';

const PAIEMENT_ICONS = {
  'Cartes bancaires': '💳',
  'Espèces': '💵',
  'Chèques Vacances': '🎫',
  'Chèques bancaires et postaux': '📄',
  'Virement': '🏦',
};

const parseArrayField = (field) => {
  if (!field) return [];
  const arr = Array.isArray(field) ? field : [field];
  let result = [];
  arr.forEach(item => {
    if (typeof item === 'string' && item.startsWith('[')) {
      try {
        const parsed = JSON.parse(item.replace(/'/g, '"'));
        if (Array.isArray(parsed)) result.push(...parsed);
        else result.push(item);
      } catch(e) {
        result.push(item.replace(/[\[\]']/g, ''));
      }
    } else {
      result.push(item);
    }
  });
  return result;
};

export default function OffreModal({ offre, onClose, user }) {
  if (!offre) return null;

  const { isProgrammed } = useProgramme();
  const [showPlanModal, setShowPlanModal] = useState(false);
  const tarifInfo = extractTarifInfo(offre);
  const alreadyPlanned = isProgrammed(offre.nom);
  const matchPct = Math.round((offre.similarity_score || 0) * 100);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <>
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        {/* Hero image banner */}
        <div style={{
          position: 'relative', height: '260px', minHeight: '260px', flexShrink: 0,
          backgroundImage: `url(${getImageUrl(offre)})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0', backgroundColor: 'var(--bg-surface-subtle)'
        }}>
          {/* Gradient scrim */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.4) 50%, rgba(0,0,0,0.1) 100%)', borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0' }} />
          
          {/* Close button */}
          <button onClick={onClose} style={{
            position: 'absolute', top: '16px', right: '16px',
            width: '38px', height: '38px', borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(8px)',
            border: 'none', color: '#0F172A',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10,
            boxShadow: 'var(--shadow-md)', transition: 'transform 0.2s'
          }}>
            <X size={18} />
          </button>

          {/* Top badges */}
          <div style={{ position: 'absolute', top: '16px', left: '16px', display: 'flex', gap: '8px', zIndex: 10 }}>
            <span style={{
              backgroundColor: 'var(--mint)', color: '#FFFFFF',
              padding: '5px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 800,
              textTransform: 'uppercase', letterSpacing: '0.04em', boxShadow: 'var(--shadow-sm)'
            }}>
              {offre.type_offre}
            </span>
            {matchPct > 0 && (
              <span className="badge-match" style={{ padding: '5px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem' }}>
                ★ {matchPct}% Recommandé
              </span>
            )}
          </div>

          {/* Titre & Localisation */}
          <div style={{ position: 'absolute', bottom: '20px', left: '24px', right: '24px', zIndex: 10 }}>
            <h2 style={{ margin: 0, fontSize: 'clamp(1.2rem, 4vw, 1.6rem)', color: '#FFFFFF', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em', textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
              {offre.nom}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem', marginTop: '8px' }}>
              <MapPin size={15} color="var(--yellow-nantes)" style={{ flexShrink: 0 }} />
              <span style={{ lineHeight: 1.3 }}>{offre.adresse || offre.ville || 'Loire-Atlantique (44)'}</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Badges d'info rapide (Prix, PMR, Animaux) */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 800,
              backgroundColor: tarifInfo.isFree ? '#DCFCE7' : 'var(--bg-surface-subtle)',
              color: tarifInfo.color, border: `1px solid ${tarifInfo.color}30`
            }}>
              💶 {tarifInfo.label}
            </span>
            
            {offre.categorie && (
              <span style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 600, backgroundColor: 'var(--mint-light)', color: 'var(--mint)', border: '1px solid rgba(0,138,59,0.2)' }}>
                📍 {offre.categorie}
              </span>
            )}
            
            {offre.accessibilite_pmr && (
              <span style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 600, backgroundColor: 'var(--bg-surface-subtle)', color: 'var(--text-main)', border: '1px solid var(--border-light)' }}>
                ♿ Accessible PMR
              </span>
            )}
            
            {offre.animaux_acceptes && (
              <span style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 600, backgroundColor: 'var(--bg-surface-subtle)', color: 'var(--text-main)', border: '1px solid var(--border-light)' }}>
                🐾 Animaux acceptés
              </span>
            )}
          </div>

          {/* Description */}
          {offre.description && (
            <div style={{ background: 'var(--bg-surface-subtle)', padding: '18px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '0.92rem', color: 'var(--text-main)', fontWeight: 700 }}>
                À propos de ce lieu
              </h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.92rem' }}>
                {offre.description}
              </p>
            </div>
          )}

          {/* Horaires d'ouverture */}
          {offre.horaires_ouverture && (
            <div style={{ padding: '16px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <h4 style={{ margin: '0 0 6px 0', color: 'var(--text-main)', fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={16} color="var(--mint)" /> Horaires d'ouverture
              </h4>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                {offre.horaires_ouverture}
              </p>
            </div>
          )}

          {/* Tarifs détaillés */}
          {offre.tarifs && (
            <div style={{ padding: '16px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)' }}>
              <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '0.88rem', fontWeight: 700 }}>
                💶 Détails de la tarification
              </h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {offre.tarifs.replace(/\|+/g, ' · ')}
              </p>
            </div>
          )}

          {/* Moyens de paiement & Équipements */}
          {offre.moyens_paiement?.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 700 }}>
                💳 Moyens de paiement acceptés
              </h4>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {parseArrayField(offre.moyens_paiement).map((p, i) => (
                  <span key={i} style={{ padding: '4px 10px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: '100px', fontSize: '0.78rem', color: 'var(--text-secondary)', border: '1px solid var(--border-light)' }}>
                    {PAIEMENT_ICONS[p] || '💰'} {p}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Équipements */}
          {offre.equipements?.length > 0 && (
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 700 }}>
                ✨ Équipements & Services
              </h4>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {parseArrayField(offre.equipements).slice(0, 8).map((eq, i) => (
                  <span key={i} style={{ padding: '4px 10px', backgroundColor: 'var(--mint-light)', borderRadius: '100px', fontSize: '0.78rem', color: 'var(--mint)', border: '1px solid rgba(0,138,59,0.2)' }}>
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* CTA & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
            
            {/* Bouton Principal : Planifier */}
            <button
              onClick={() => setShowPlanModal(true)}
              className={alreadyPlanned ? "btn-secondary" : "btn-primary"}
              style={{ width: '100%', padding: '14px', fontSize: '0.98rem' }}
            >
              {alreadyPlanned ? <CheckCircle size={18} color="var(--mint)" /> : <CalendarDays size={18} />}
              {alreadyPlanned ? 'Déjà dans mon programme (Modifier)' : 'Ajouter à mon programme'}
            </button>

            {/* Liens externes (Téléphone & Web) */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {offre.telephone && (
                <a
                  href={`tel:${offre.telephone}`}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '10px 14px', fontSize: '0.88rem', minWidth: '140px' }}
                >
                  <Phone size={15} color="var(--mint)" /> {offre.telephone}
                </a>
              )}
              {offre.site_web && (
                <a
                  href={offre.site_web.startsWith('http') ? offre.site_web : `https://${offre.site_web}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ flex: 1, padding: '10px 14px', fontSize: '0.88rem', minWidth: '140px' }}
                >
                  <Globe size={15} color="var(--mint)" /> Site web officiel
                </a>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>

    {/* Modal Planifier */}
    {showPlanModal && (
      <PlanModal offre={offre} onClose={() => setShowPlanModal(false)} user={user} />
    )}
    </>
  );
}
