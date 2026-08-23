import React, { useState } from 'react';
import { Heart, X, Sparkles } from 'lucide-react';
import { API_BASE_URL } from '../utils/constants';

const CARDS = [
    // HUB RESTAURANTS
    {"id": "resto_gastro", "title": "🍽️ Dîner Gastronomique", "subtitle": "Étoilé, Raffiné & Dégustation", "category": "Restauration", "tags": ["gastronomie", "restaurant", "luxe", "dégustation", "chef", "raffiné", "vin"], "image": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80"},
    {"id": "resto_street", "title": "🌮 Street Food Local", "subtitle": "Food Truck, Rapide & Convivial", "category": "Restauration", "tags": ["street food", "restaurant", "burger", "rapide", "food truck", "tacos", "décontracté"], "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80"},
    {"id": "resto_brasserie", "title": "🍻 Brasserie Traditionnelle", "subtitle": "Bistrot, Convivial & Copieux", "category": "Restauration", "tags": ["brasserie", "restaurant", "bistrot", "viande", "terroir", "traditionnel"], "image": "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80"},
    
    // HUB HOTELS / HEBERGEMENTS
    {"id": "hotel_luxe", "title": "🛎️ Hôtel 4 Étoiles & Spa", "subtitle": "Détente, Piscine & Confort", "category": "Hébergement", "tags": ["hôtel", "luxe", "spa", "détente", "piscine", "confort", "chambre"], "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80"},
    {"id": "hotel_nature", "title": "🏕️ Nuit Insolite en Nature", "subtitle": "Cabane, Tente & Bivouac", "category": "Hébergement", "tags": ["hôtel", "insolite", "nature", "cabane", "camping", "forêt", "bivouac"], "image": "https://images.unsplash.com/photo-1504280195971-9659f81640cc?auto=format&fit=crop&w=600&q=80"},
    {"id": "hotel_boutique", "title": "🛌 Boutique Hôtel Design", "subtitle": "Urbain, Déco & Intimiste", "category": "Hébergement", "tags": ["hôtel", "boutique", "design", "urbain", "intimiste", "centre-ville"], "image": "https://images.unsplash.com/photo-1551882547-ff40eb0d8e73?auto=format&fit=crop&w=600&q=80"},
    
    // HUB CULTURE / PATRIMOINE
    {"id": "culture_musee", "title": "🖼️ Musée d'Arts", "subtitle": "Expositions, Peintures & Silence", "category": "Culture", "tags": ["musée", "culture", "art", "exposition", "peinture", "galerie"], "image": "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=600&q=80"},
    {"id": "culture_chateau", "title": "🏰 Château Historique", "subtitle": "Histoire, Architecture & Remparts", "category": "Culture", "tags": ["château", "culture", "patrimoine", "histoire", "architecture", "visite", "remparts"], "image": "https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?auto=format&fit=crop&w=600&q=80"},
    {"id": "culture_theatre", "title": "🎭 Théâtre & Spectacle Vivant", "subtitle": "Comédie, Drame & Scène", "category": "Culture", "tags": ["théâtre", "culture", "spectacle", "scène", "comédie", "acteur"], "image": "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=600&q=80"},
    
    // HUB EVENEMENTS / NUIT
    {"id": "event_rock", "title": "🎸 Concert Live Rock", "subtitle": "Énergie, Live & Décibels", "category": "Événement", "tags": ["événement", "rock", "concert", "musique", "live", "festival", "scène"], "image": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80"},
    {"id": "event_electro", "title": "⚡ Festival Électro", "subtitle": "Basses, Nuit & Danse", "category": "Événement", "tags": ["événement", "électro", "techno", "festival", "nuit", "clubbing"], "image": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80"},
    {"id": "event_match", "title": "⚽ Match Sportif", "subtitle": "Supporters, Stade & Ambiance", "category": "Événement", "tags": ["événement", "sport", "match", "stade", "ambiance", "foot", "équipe"], "image": "https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=600&q=80"},
    
    // HUB LOISIRS / PLEIN AIR
    {"id": "loisir_parc", "title": "🌿 Balade en Parc Botanique", "subtitle": "Nature, Famille & Détente", "category": "Loisir", "tags": ["loisir", "nature", "parc", "jardin", "balade", "famille", "détente"], "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80"},
    {"id": "loisir_nautique", "title": "🛶 Activité Nautique", "subtitle": "Paddle, Canoë & Rivière", "category": "Loisir", "tags": ["loisir", "nautique", "eau", "canoë", "paddle", "rivière", "sport"], "image": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80"},
    {"id": "loisir_escape", "title": "🧩 Escape Game", "subtitle": "Enigmes, Amis & Chrono", "category": "Loisir", "tags": ["loisir", "escape game", "jeu", "énigme", "amis", "intérieur"], "image": "https://images.unsplash.com/photo-1518972554570-5b5840243eec?auto=format&fit=crop&w=600&q=80"}
];

export default function SwipeOnboarding({ user, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedCards, setLikedCards] = useState([]);
  const [direction, setDirection] = useState(null); // 'left' | 'right' | null

  if (currentIndex >= CARDS.length) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-light)' }}>
          <Sparkles size={48} color="var(--mint)" style={{ margin: '0 auto 20px' }} />
          <h2 style={{ fontSize: '2rem' }}>Analyse terminée !</h2>
          <p style={{ color: 'var(--text-muted)' }}>Ton profil d'explorateur 44Cityzen est prêt.</p>
        </div>
      </div>
    );
  }

  const currentCard = CARDS[currentIndex];

  const handleSwipe = async (liked) => {
    setDirection(liked ? 'right' : 'left');
    
    const newLiked = liked ? [...likedCards, currentCard.id] : likedCards;
    setLikedCards(newLiked);

    setTimeout(async () => {
      setDirection(null);
      if (currentIndex + 1 >= CARDS.length) {
        // Enregistrement API
        try {
          const res = await fetch(`${API_BASE_URL}/api/profile`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: user.email,
              nom: user.nom,
              age: user.age,
              liked_cards: newLiked
            })
          });
          const data = await res.json();
          if (data.status === 'success') {
            onComplete(data.profile);
          }
        } catch (err) {
          console.error(err);
          onComplete({ ...user, tags_preferences: newLiked }); // Fallback
        }
      }
      setCurrentIndex(prev => prev + 1);
    }, 300);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      
      <div style={{ position: 'absolute', top: '40px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--text-light)', margin: 0, fontSize: '1.8rem' }}>Onboarding Cityzy</h2>
        <p style={{ color: 'var(--text-muted)' }}>Swipe pour entraîner ton IA personnelle ({currentIndex + 1}/{CARDS.length})</p>
      </div>

      <div style={{ 
        width: '100%', maxWidth: '400px', height: '600px', backgroundColor: 'var(--bg-card)', 
        borderRadius: '30px', overflow: 'hidden', position: 'relative',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: '1px solid rgba(255,255,255,0.1)',
        transform: direction === 'right' ? 'translateX(100vw) rotate(20deg)' : direction === 'left' ? 'translateX(-100vw) rotate(-20deg)' : 'translateX(0) rotate(0)',
        opacity: direction ? 0 : 1,
        transition: direction ? 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
      }}>
        <div style={{ height: '70%', backgroundImage: `url(${currentCard.image})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, var(--bg-card) 100%)' }}></div>
          <div style={{ position: 'absolute', top: '20px', left: '20px', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', color: 'var(--text-light)', padding: '6px 12px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600 }}>
            {currentCard.category}
          </div>
        </div>
        
        <div style={{ padding: '0 25px', position: 'relative', zIndex: 2, marginTop: '-20px' }}>
          <h3 style={{ fontSize: '1.8rem', color: 'var(--text-light)', margin: '0 0 10px 0' }}>{currentCard.title}</h3>
          <p style={{ color: 'var(--mint)', fontWeight: 500, fontSize: '1rem', margin: '0 0 15px 0' }}>{currentCard.subtitle}</p>
        </div>

        <div style={{ position: 'absolute', bottom: '30px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '30px' }}>
          <button 
            onClick={() => handleSwipe(false)}
            style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
            className="hover-scale"
          >
            <X size={32} />
          </button>
          
          <button 
            onClick={() => handleSwipe(true)}
            style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'var(--mint-transparent)', border: '1px solid var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mint)', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.3)' }}
            className="hover-scale"
          >
            <Heart size={32} fill="currentColor" />
          </button>
        </div>
      </div>
      
    </div>
  );
}
