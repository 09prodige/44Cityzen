import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Search, MapPin, Compass, Utensils, Bed, Tent, PartyPopper, LayoutGrid, Map, ArrowUpDown } from 'lucide-react';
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

export default function SearchPage({ user }) {
  const [activeCategory, setActiveCategory] = useState('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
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
      console.error(err);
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
      
      {/* Category Pills */}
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
                transition: 'all 0.2s',
                boxShadow: isActive ? 'var(--shadow-mint)' : 'var(--shadow-xs)'
              }}
            >
              {cat.icon} {cat.label}
            </button>
          );
        })}
      </div>

      {/* Barre de Recherche & Contrôles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px', background: '#FFFFFF', padding: '20px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
        
        {/* Input pleine largeur */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={20} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Rechercher par mots-clés (ex: terrasse, art moderne, crêperie, Clisson, concert)..."
            style={{
              width: '100%',
              padding: '14px 16px 14px 48px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-light)',
              backgroundColor: 'var(--bg-surface-subtle)',
              fontSize: '1rem',
              color: 'var(--text-main)',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Filtres & Bascules */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '1.1rem' }}>
              {activeCategory === 'TOUS' ? 'Toutes les sorties' : CATEGORIES.find(c => c.id === activeCategory)?.label}
            </span>
            {total > 0 && (
              <span style={{ color: 'var(--mint)', backgroundColor: 'var(--mint-light)', padding: '3px 10px', borderRadius: '100px', fontSize: '0.82rem', fontWeight: 700 }}>
                {total} adresses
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
                <option value="match">Pertinence IA</option>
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
                  fontSize: '0.85rem'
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
                  fontSize: '0.85rem'
                }}
              >
                <Map size={15} /> Carte
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Contenu : Grille ou Carte */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '380px', width: '100%' }}>
          <div className="sparkle-loader">
            <div className="sparkle-logo-wrap">
              <div className="sparkle-halo" />
              <img src="/logo (2).png" alt="Recherche IA" className="sparkle-img" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--mint)', fontWeight: 800, fontSize: '1.05rem', marginBottom: '6px' }}>
              <Sparkles size={20} className="spin-slow" color="var(--yellow-nantes)" />
              <span>Exploration des offres en cours...</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0, textAlign: 'center' }}>
              Filtrage sémantique et calcul du score de similarité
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
                    style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
                  >
                    <div style={{
                      height: '210px',
                      backgroundColor: 'var(--bg-surface-subtle)',
                      backgroundImage: `url(${getImageUrl(offre)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative'
                    }}>
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%)' }} />

                      {/* Tag Prix */}
                      <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 2 }}>
                        <span style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          color: tarifInfo.color,
                          fontWeight: 800,
                          fontSize: '0.78rem',
                          padding: '4px 10px',
                          borderRadius: '100px',
                          boxShadow: 'var(--shadow-sm)'
                        }}>
                          {tarifInfo.label}
                        </span>
                      </div>

                      {/* Score Match */}
                      {matchPct > 0 && (
                        <div style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 2 }}>
                          <span className="badge-match" style={{ padding: '4px 10px', borderRadius: '100px', fontSize: '0.78rem' }}>
                            ★ {matchPct}% Match
                          </span>
                        </div>
                      )}

                      {/* Type d'offre */}
                      <div style={{ position: 'absolute', bottom: '12px', left: '12px', zIndex: 2 }}>
                        <span style={{
                          backgroundColor: 'rgba(0, 138, 59, 0.9)',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          textTransform: 'uppercase'
                        }}>
                          {offre.type_offre}
                        </span>
                      </div>
                    </div>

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

                      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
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

          {/* Pagination */}
          {viewMode === 'grid' && totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '14px', marginTop: '40px' }}>
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="btn-secondary"
                style={{ padding: '8px 18px', fontSize: '0.88rem', opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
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
                style={{ padding: '8px 18px', fontSize: '0.88rem', opacity: page === totalPages ? 0.4 : 1, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
              >
                Suivant →
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--border-medium)' }}>
          <Compass size={40} color="var(--mint)" style={{ marginBottom: '12px' }} />
          <h3 style={{ color: 'var(--text-main)', marginBottom: '8px' }}>Aucun lieu ne correspond à vos critères</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 16px auto' }}>
            Essayez de modifier votre terme de recherche.
          </p>
          <button onClick={() => { setActiveCategory('TOUS'); setSearchQuery(''); }} className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.88rem' }}>
            Voir toutes les offres
          </button>
        </div>
      )}

      {selectedOffre && <OffreModal offre={selectedOffre} onClose={() => setSelectedOffre(null)} user={user} />}

    </div>
  );
}
