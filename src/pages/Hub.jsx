import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Search, MapPin, Compass, Utensils, Bed, Tent, PartyPopper, LayoutGrid, Map, Sparkles, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import OffreModal from '../components/OffreModal';
import { getImageUrl, extractTarifInfo } from '../utils/helpers';
import { API_BASE_URL } from '../utils/constants';
const MapView = lazy(() => import('../components/MapView'));

const CATEGORIES = [
  { id: 'TOUS', label: 'Tout explorer', icon: <Compass size={18} /> },
  { id: 'RESTAURANT', label: 'Gastronomie', icon: <Utensils size={18} /> },
  { id: 'HOTEL', label: 'Hébergements', icon: <Bed size={18} /> },
  { id: 'CULTURE', label: 'Culture & Musées', icon: <MapPin size={18} /> },
  { id: 'EVENEMENT', label: 'Événements', icon: <PartyPopper size={18} /> },
  { id: 'LOISIR', label: 'Plein air & Loisirs', icon: <Tent size={18} /> }
];

export default function Hub({ user }) {
  const [activeCategory, setActiveCategory] = useState('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [selectedOffre, setSelectedOffre] = useState(null);
  
  // Pagination & Sort
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('match');
  const [cityFilter, setCityFilter] = useState('');

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const payload = {
        query: searchQuery,
        user_tags: user ? (user.tags_preferences || []) : [],
        type_filter: activeCategory === 'TOUS' ? null : activeCategory,
        ville: cityFilter || user?.ville_residence || user?.commune || null,
        top_n: viewMode === 'map' ? 50 : 12,
        page: viewMode === 'map' ? 1 : page,
        sort_by: sortBy
      };
      
      const response = await fetch(`${API_BASE_URL}/api/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.status === 'success') {
        setOffres(data.recommendations);
        setTotalPages(data.total_pages || 1);
        setTotal(data.total || 0);
      }
    } catch (err) {
      console.error("Erreur lors de la récupération des offres:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchRecommendations();
    }, 250);
    return () => clearTimeout(timeout);
  }, [activeCategory, searchQuery, page, sortBy, viewMode, cityFilter, user]);

  const handleCategoryChange = (catId) => { setActiveCategory(catId); setPage(1); };
  const handleSearchChange = (e) => { setSearchQuery(e.target.value); setPage(1); };
  const handleSortChange = (e) => { setSortBy(e.target.value); setPage(1); };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', boxSizing: 'border-box' }}>
      
      {/* Catégories - Horizontal Scroll Bar */}
      <div style={{ display: 'flex', overflowX: 'auto', gap: '8px', marginBottom: '24px', paddingBottom: '4px' }} className="no-scrollbar">
        {CATEGORIES.map(cat => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '8px', 
                padding: '10px 18px', 
                background: isActive ? 'var(--mint)' : '#FFFFFF', 
                color: isActive ? '#FFFFFF' : 'var(--text-secondary)', 
                border: isActive ? '1px solid var(--mint)' : '1px solid var(--border-light)', 
                borderRadius: 'var(--radius-full)',
                fontSize: '0.9rem', 
                fontWeight: isActive ? 700 : 500, 
                cursor: 'pointer', 
                whiteSpace: 'nowrap', 
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isActive ? 'var(--shadow-mint)' : 'var(--shadow-xs)'
              }}
            >
              {cat.icon} {cat.label}
            </button>
          );
        })}
      </div>

      {/* Hero Banner Inspirant */}
      <div style={{ 
        marginBottom: '32px', 
        background: 'var(--hero-gradient)', 
        padding: 'clamp(28px, 4vw, 44px)', 
        borderRadius: 'var(--radius-xl)', 
        position: 'relative', 
        overflow: 'hidden', 
        boxShadow: 'var(--shadow-lg)' 
      }}>
        {/* Cercles décoratifs lumineux */}
        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '220px', height: '220px', borderRadius: '50%', background: 'var(--yellow-gradient)', opacity: 0.15, filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '-50px', left: '10%', width: '180px', height: '180px', borderRadius: '50%', background: '#FFFFFF', opacity: 0.08, filter: 'blur(30px)' }} />
        
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '680px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', padding: '5px 14px', borderRadius: '100px', color: '#FFFFFF', fontSize: '0.8rem', fontWeight: 700, marginBottom: '14px' }}>
            <Sparkles size={14} color="var(--yellow-nantes)" /> Plateforme Open Data & IA Loire-Atlantique
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)', color: '#FFFFFF', lineHeight: 1.15, margin: '0 0 12px 0', letterSpacing: '-0.02em' }}>
            Bienvenue {user?.nom ? `${user.nom}` : ''},<br/>
            <span style={{ color: 'var(--yellow-nantes)' }}>Explorez les pépites de la métropole</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', margin: 0, lineHeight: 1.5 }}>
            Sorties culturelles, gastronomie locale, événements et hébergements sélectionnés sur-mesure par nos algorithmes de recommandation.
          </p>
        </div>
      </div>

      {/* Barre de Recherche & Contrôles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px', background: '#FFFFFF', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
        
        {/* Ligne 1 : Input de recherche pleine largeur */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Rechercher un lieu, un concert, un resto, une envie (ex: crêperie, musée, Erdre)..."
            style={{
              width: '100%',
              padding: '12px 14px 12px 42px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-surface-subtle)',
              fontSize: '0.95rem',
              color: 'var(--text-main)',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Ligne 2 : Filtres & Bascules */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1rem' }}>
              {activeCategory === 'TOUS' ? 'Tous les résultats' : CATEGORIES.find(c => c.id === activeCategory)?.label}
            </span>
            {total > 0 && (
              <span style={{ color: 'var(--mint)', backgroundColor: 'var(--mint-light)', padding: '2px 8px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 700 }}>
                {total} lieux trouvés
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Tri */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ArrowUpDown size={14} color="var(--text-muted)" />
              <select
                value={sortBy}
                onChange={handleSortChange}
                style={{
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#FFFFFF',
                  color: 'var(--text-main)',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                <option value="match">Pertinence (IA Ridge)</option>
                <option value="alpha">Nom (A-Z)</option>
              </select>
            </div>

            {/* Bascule Grille / Carte */}
            <div style={{ display: 'flex', background: 'var(--bg-surface-subtle)', padding: '3px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-light)' }}>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '6px 14px',
                  border: 'none',
                  borderRadius: 'var(--radius-full)',
                  cursor: 'pointer',
                  backgroundColor: viewMode === 'grid' ? '#FFFFFF' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--mint)' : 'var(--text-muted)',
                  fontWeight: viewMode === 'grid' ? 700 : 500,
                  boxShadow: viewMode === 'grid' ? 'var(--shadow-xs)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.85rem',
                  transition: 'all 0.2s'
                }}
              >
                <LayoutGrid size={15} /> Grille
              </button>
              <button
                onClick={() => setViewMode('map')}
                style={{
                  padding: '6px 14px',
                  border: 'none',
                  borderRadius: 'var(--radius-full)',
                  cursor: 'pointer',
                  backgroundColor: viewMode === 'map' ? '#FFFFFF' : 'transparent',
                  color: viewMode === 'map' ? 'var(--mint)' : 'var(--text-muted)',
                  fontWeight: viewMode === 'map' ? 700 : 500,
                  boxShadow: viewMode === 'map' ? 'var(--shadow-xs)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.85rem',
                  transition: 'all 0.2s'
                }}
              >
                <Map size={15} /> Carte
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Contenu Principal : Grille ou Carte */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '380px', width: '100%' }}>
          <div className="sparkle-loader">
            <div className="sparkle-logo-wrap">
              <div className="sparkle-halo" />
              <img src="/logo (2).png" alt="Chargement IA" className="sparkle-img" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--mint)', fontWeight: 800, fontSize: '1.05rem', marginBottom: '6px' }}>
              <Sparkles size={20} className="spin-slow" color="var(--yellow-nantes)" />
              <span>Calcul des recommandations personnalisées...</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0, textAlign: 'center' }}>
              Nos algorithmes ajustent les scores de pertinence selon votre profil
            </p>
          </div>
        </div>
      ) : offres.length > 0 ? (
        <>
          {viewMode === 'map' ? (
            <Suspense fallback={<div className="shimmer" style={{ height: '550px', borderRadius: 'var(--radius-xl)' }} />}>
              <MapView offres={offres} onOffreClick={setSelectedOffre} />
            </Suspense>
          ) : (
            <div className="hub-grid">
              {offres.map((offre) => {
                const tarifInfo = extractTarifInfo(offre);
                const matchPct = Math.round((offre.similarity_score || 0) * 100);

                return (
                  <div
                    key={offre.id || offre.nom}
                    onClick={() => setSelectedOffre(offre)}
                    className="hover-card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                    }}
                  >
                    {/* Image Container */}
                    <div style={{
                      height: '210px',
                      backgroundColor: 'var(--bg-surface-subtle)',
                      backgroundImage: `url(${getImageUrl(offre)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative'
                    }}>
                      {/* Gradient scrim */}
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%)' }} />

                      {/* Tag Prix en haut à gauche */}
                      <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 2 }}>
                        <span style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          color: tarifInfo.color,
                          fontWeight: 800,
                          fontSize: '0.78rem',
                          padding: '4px 10px',
                          borderRadius: '100px',
                          boxShadow: 'var(--shadow-sm)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          {tarifInfo.label}
                        </span>
                      </div>

                      {/* Badge Match IA en haut à droite */}
                      {matchPct > 0 && (
                        <div style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 2 }}>
                          <span className="badge-match" style={{
                            padding: '4px 10px',
                            borderRadius: '100px',
                            fontSize: '0.78rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}>
                            ★ {matchPct}% Match
                          </span>
                        </div>
                      )}

                      {/* Type d'offre au bas de l'image */}
                      <div style={{ position: 'absolute', bottom: '12px', left: '12px', zIndex: 2 }}>
                        <span style={{
                          backgroundColor: 'rgba(0, 138, 59, 0.9)',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}>
                          {offre.type_offre}
                        </span>
                      </div>
                    </div>

                    {/* Body de la carte */}
                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <h3 style={{
                        margin: '0 0 8px 0',
                        fontSize: '1.12rem',
                        color: 'var(--text-main)',
                        fontWeight: 700,
                        lineHeight: 1.25,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {offre.nom}
                      </h3>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '12px' }}>
                        <MapPin size={14} color="var(--mint)" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {offre.ville || 'Loire-Atlantique (44)'}
                        </span>
                      </div>

                      <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.88rem',
                        lineHeight: 1.45,
                        margin: '0 0 16px 0',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {offre.description || "Découvrez ce lieu emblématique de la métropole nantaise."}
                      </p>

                      {/* Footer de la carte */}
                      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                        <span style={{
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: 'var(--text-muted)',
                          maxWidth: '180px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {offre.categorie || 'Tourisme'}
                        </span>

                        <div style={{ display: 'flex', gap: '6px', fontSize: '0.9rem' }}>
                          {offre.accessibilite_pmr && <span title="Accessible PMR">♿</span>}
                          {offre.animaux_acceptes && <span title="Animaux acceptés">🐾</span>}
                          {offre.telephone && <span title="Téléphone disponible">📞</span>}
                          {offre.site_web && <span title="Site web officiel">🌐</span>}
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination (Vue Grille) */}
          {viewMode === 'grid' && totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '14px', marginTop: '40px' }}>
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="btn-secondary"
                style={{
                  padding: '8px 18px',
                  fontSize: '0.88rem',
                  opacity: page === 1 ? 0.4 : 1,
                  cursor: page === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                ← Précédent
              </button>
              <span style={{ color: 'var(--text-main)', fontWeight: 700, fontSize: '0.9rem' }}>
                Page {page} sur {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="btn-secondary"
                style={{
                  padding: '8px 18px',
                  fontSize: '0.88rem',
                  opacity: page === totalPages ? 0.4 : 1,
                  cursor: page === totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Suivant →
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--border-medium)' }}>
          <Compass size={40} color="var(--mint)" style={{ marginBottom: '12px' }} />
          <h3 style={{ color: 'var(--text-main)', marginBottom: '8px' }}>Aucun lieu ne correspond à ces critères</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 16px auto' }}>
            Essayez de réinitialiser la recherche ou de sélectionner une autre catégorie pour explorer le catalogue.
          </p>
          <button onClick={() => { setActiveCategory('TOUS'); setSearchQuery(''); }} className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.88rem' }}>
            Voir toutes les offres
          </button>
        </div>
      )}

      {/* Modal Fiche Détaillée */}
      {selectedOffre && <OffreModal offre={selectedOffre} onClose={() => setSelectedOffre(null)} user={user} />}

      {/* Galerie Inspirations */}
      <div style={{ marginTop: '60px', paddingTop: '36px', borderTop: '1px solid var(--border-light)' }}>
        <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={20} color="var(--yellow-nantes)" /> Inspirations & Patrimoine du 44
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {[
            { img: '/nantes2.jpg', title: "Château des Ducs de Bretagne", tag: "Histoire" },
            { img: '/nantes3.jpg', title: "Les Machines de l'Île", tag: "Création" },
            { img: '/nantes4.jpg', title: "Bords de l'Erdre & Parcs", tag: "Nature" },
            { img: '/nantes5.jpg', title: "Passage Pommeraye", tag: "Architecture" },
          ].map((item, idx) => (
            <div key={idx} className="hover-scale" style={{ height: '180px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative', boxShadow: 'var(--shadow-sm)' }}>
              <img src={item.img} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '14px' }}>
                <span style={{ color: 'var(--yellow-nantes)', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase' }}>{item.tag}</span>
                <span style={{ color: '#FFFFFF', fontSize: '0.92rem', fontWeight: 700 }}>{item.title}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
