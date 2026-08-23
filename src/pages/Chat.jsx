import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, Bot, User, Sparkles, Compass, ChevronRight, CornerDownLeft } from 'lucide-react';
import OffreModal from '../components/OffreModal';
import { getImageUrl, extractTarifInfo } from '../utils/helpers';
import { API_BASE_URL } from '../utils/constants';

const SUGGESTIONS = [
  "Resto sympa et pas trop cher à Nantes ce soir",
  "Sortie culturelle ou musée en famille ce week-end",
  "Idée de balade nature au bord de l'eau",
  "Où sortir pour boire un verre entre amis ?"
];

function MessageRecommendations({ recs, onSelect }) {
  const [showAll, setShowAll] = useState(false);
  const displayedRecs = showAll ? recs : recs.slice(0, 3);
  const bestScore = recs[0]?.similarity_score || 0;

  return (
    <div style={{ maxWidth: '100%', marginTop: '14px' }}>
      {/* Barre de correspondance IA */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <div style={{ height: '3px', flex: 1, background: 'var(--bg-surface-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.round(bestScore * 100)}%`, background: 'var(--mint-gradient)', borderRadius: '4px' }} />
        </div>
        <span style={{ color: 'var(--mint)', fontWeight: 800, fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
          ★ {Math.round(bestScore * 100)}% de match IA
        </span>
      </div>

      {/* Grille de micro-cartes (3 colonnes) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
        {displayedRecs.map((rec, j) => {
          const tarif = extractTarifInfo(rec);
          const score = Math.round((rec.similarity_score || 0) * 100);

          return (
            <div
              key={j}
              onClick={() => onSelect(rec)}
              className="hover-card"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{ height: '90px', backgroundImage: `url(${getImageUrl(rec)})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '6px', left: '6px', backgroundColor: 'rgba(255,255,255,0.95)', color: 'var(--mint)', padding: '2px 8px', borderRadius: '100px', fontSize: '0.65rem', fontWeight: 800 }}>
                  {rec.type_offre}
                </div>
                {score > 0 && (
                  <div style={{ position: 'absolute', bottom: '6px', right: '6px', backgroundColor: 'var(--yellow-gradient)', color: '#0F172A', padding: '2px 8px', borderRadius: '100px', fontSize: '0.68rem', fontWeight: 800 }}>
                    {score}%
                  </div>
                )}
              </div>

              <div style={{ padding: '10px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '0.82rem', color: 'var(--text-main)', fontWeight: 700, lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {rec.nom}
                </h4>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: 'auto', paddingTop: '6px' }}>
                  <MapPin size={11} color="var(--mint)" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {rec.ville || '44'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bouton Voir plus */}
      {recs.length > 3 && (
        <button
          onClick={() => setShowAll(prev => !prev)}
          className="btn-secondary"
          style={{ marginTop: '12px', padding: '6px 16px', fontSize: '0.8rem', width: '100%' }}
        >
          {showAll ? `Voir moins` : `Voir les ${recs.length - 3} autres suggestions`}
        </button>
      )}
    </div>
  );
}

export default function Chat({ user }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Salut ${user?.nom || 'Citoyen'} ! Je suis **Cityzy**, ton guide intelligent pour la métropole nantaise 🤖. Dis-moi ce que tu cherches (type d'activité, ambiance, moment, budget) et je te sélectionne les meilleures options !`,
      recs: null
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedOffre, setSelectedOffre] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendQuery = async (queryText) => {
    if (!queryText.trim() || loading) return;

    const userMsg = queryText.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg, recs: null }]);
    setLoading(true);

    try {
      const payload = {
        message: userMsg,
        user_tags: user ? user.tags_preferences : [],
        email: user ? user.email : null
      };
      
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      
      if (data.status === 'success') {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.reply, 
          recs: data.recommendations?.length > 0 ? data.recommendations : null 
        }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "Désolé, je n'ai pas pu analyser cette demande. Peux-tu reformuler ?", recs: null }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Oups, impossible de joindre le serveur IA ! Vérifiez que l'API Python est bien lancée.", recs: null }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  return (
    <div style={{ height: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column', maxWidth: '980px', margin: '0 auto', boxSizing: 'border-box' }}>
      
      {/* Header du Chat */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
        border: '1px solid var(--border-light)', borderBottom: 'none',
        boxShadow: 'var(--shadow-xs)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--mint-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', boxShadow: 'var(--shadow-mint)' }}>
            <Bot size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.05rem', margin: 0, color: 'var(--text-main)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
              Cityzy Assistant <Sparkles size={15} color="var(--yellow-nantes)" />
            </h2>
            <span style={{ fontSize: '0.78rem', color: 'var(--mint)', fontWeight: 600 }}>
              ● Connecté au moteur de recommandation Ridge
            </span>
          </div>
        </div>

        <div className="desktop-only" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-surface-subtle)', padding: '5px 12px', borderRadius: '100px' }}>
          NLP Français v2
        </div>
      </div>

      {/* Zone des Messages (Scrollable) */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px 20px',
        backgroundColor: 'var(--bg-app)',
        borderLeft: '1px solid var(--border-light)',
        borderRight: '1px solid var(--border-light)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';

          return (
            <div key={idx} style={{
              display: 'flex',
              gap: '12px',
              alignSelf: isUser ? 'flex-end' : 'flex-start',
              maxWidth: isUser ? '80%' : '88%'
            }}>
              {!isUser && (
                <div style={{
                  width: '34px', height: '34px', borderRadius: '50%',
                  background: 'var(--mint-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#FFFFFF', flexShrink: 0, marginTop: '2px', boxShadow: '0 2px 6px rgba(0,138,59,0.25)'
                }}>
                  <Bot size={18} />
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{
                  padding: '14px 18px',
                  borderRadius: isUser ? '20px 20px 4px 20px' : '4px 20px 20px 20px',
                  background: isUser ? 'var(--mint-gradient)' : '#FFFFFF',
                  color: isUser ? '#FFFFFF' : 'var(--text-main)',
                  border: isUser ? 'none' : '1px solid var(--border-light)',
                  boxShadow: isUser ? 'var(--shadow-mint)' : 'var(--shadow-xs)',
                  fontSize: '0.94rem',
                  lineHeight: 1.55,
                  wordBreak: 'break-word'
                }}>
                  {msg.content}
                </div>

                {/* Micro-cartes de recommandation */}
                {msg.recs && msg.recs.length > 0 && (
                  <MessageRecommendations recs={msg.recs} onSelect={setSelectedOffre} />
                )}
              </div>

              {isUser && (
                <div style={{
                  width: '34px', height: '34px', borderRadius: '50%',
                  background: 'var(--yellow-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#0F172A', fontWeight: 800, flexShrink: 0, marginTop: '2px', fontSize: '0.85rem'
                }}>
                  {user?.avatar || user?.nom?.charAt(0) || 'U'}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'var(--mint-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}>
              <Bot size={18} />
            </div>
            <div style={{ padding: '12px 18px', borderRadius: '4px 20px 20px 20px', background: '#FFFFFF', border: '1px solid var(--border-light)', display: 'flex', gap: '6px', alignItems: 'center' }}>
              <div className="typing-dot" style={{ animationDelay: '0s' }} />
              <div className="typing-dot" style={{ animationDelay: '0.2s' }} />
              <div className="typing-dot" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions rapides (Pills cliquables) */}
      <div style={{
        padding: '10px 16px',
        backgroundColor: '#FFFFFF',
        borderLeft: '1px solid var(--border-light)',
        borderRight: '1px solid var(--border-light)',
        display: 'flex',
        gap: '8px',
        overflowX: 'auto'
      }} className="no-scrollbar">
        {SUGGESTIONS.map((sug, i) => (
          <button
            key={i}
            onClick={() => sendQuery(sug)}
            disabled={loading}
            style={{
              padding: '6px 14px',
              backgroundColor: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-full)',
              color: 'var(--text-secondary)',
              fontSize: '0.78rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--mint-light)'; e.currentTarget.style.color = 'var(--mint)'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'var(--bg-surface-subtle)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            💬 {sug}
          </button>
        ))}
      </div>

      {/* Input de saisie */}
      <form onSubmit={handleSend} style={{
        display: 'flex',
        gap: '10px',
        padding: '14px 16px',
        backgroundColor: '#FFFFFF',
        borderRadius: '0 0 var(--radius-xl) var(--radius-xl)',
        border: '1px solid var(--border-light)',
        borderTop: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Écrivez un message (ex: 'Où manger une bonne galette bretonne ?')..."
          style={{
            flex: 1,
            padding: '12px 18px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-light)',
            backgroundColor: 'var(--bg-surface-subtle)',
            color: 'var(--text-main)',
            fontSize: '0.94rem'
          }}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-primary"
          style={{
            padding: '0 22px',
            borderRadius: 'var(--radius-full)',
            opacity: loading || !input.trim() ? 0.5 : 1,
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer'
          }}
        >
          <Send size={18} />
          <span className="desktop-only">Envoyer</span>
        </button>
      </form>

      {/* Modal d'offre si clic sur une recommandation */}
      {selectedOffre && <OffreModal offre={selectedOffre} onClose={() => setSelectedOffre(null)} user={user} />}

    </div>
  );
}
