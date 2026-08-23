import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, MapPin, Briefcase, Car, Users, Euro, Accessibility, Heart, Sun, Dumbbell, ArrowRight, ArrowLeft } from 'lucide-react';
import { API_BASE_URL } from '../utils/constants';

export default function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [communes, setCommunes] = useState([]);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetch('https://geo.api.gouv.fr/departements/44/communes?fields=nom&format=json')
      .then(res => res.json())
      .then(data => {
        const sorted = data.map(c => c.nom).sort();
        setCommunes(sorted);
      })
      .catch(err => console.error("Erreur API Geo:", err));
  }, []);

  const [formData, setFormData] = useState({
    email: '', password: '', nom: '', age: 25, ville_residence: 'Nantes', profession: '',
    moyen_transport: 'transports', situation_familiale: 'solo',
    budget_sortie: 'intermediaire', regimes_alimentaires: [],
    besoin_pmr: false, animaux_compagnie: false,
    pratique_sport: false, rythme_vie: 'weekend'
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxToggle = (field, value) => {
    setFormData(prev => {
      const current = prev[field];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      const data = await res.json();
      if (data.status === 'success') {
        onLogin(data.user);
        navigate('/');
      } else {
        setError(data.error || 'Erreur de connexion');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.status === 'success') {
        onLogin(data.user);
        navigate('/');
      } else {
        setError(data.error || 'Erreur d\'inscription');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '15px 15px 15px 45px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'var(--text-light)', fontSize: '1rem', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-dark)', backgroundImage: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.1), transparent 40%)', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '500px', padding: 'clamp(20px, 5vw, 40px)', backgroundColor: 'var(--bg-card)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <img
            src="/logo (2).png"
            alt="44Cityzen"
            style={{ height: '48px', width: 'auto', objectFit: 'contain', marginBottom: '12px' }}
          />
          <h2 style={{ fontSize: '1.5rem', margin: '0 0 4px 0', color: 'var(--text-light)' }}>
            {isRegistering ? 'Rejoindre 44Cityzen' : 'Connexion'}
          </h2>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>
            {isRegistering ? `Étape ${step} sur 4` : 'Accédez à votre hub 44Cityzen'}
          </p>
        </div>

        {error && <div style={{ padding: '10px', backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '8px', marginBottom: '16px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

        {!isRegistering ? (
          // FORMULAIRE DE CONNEXION
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="email" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} required style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="password" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} required style={inputStyle} />
              </div>
            </div>
            <button type="submit" disabled={loading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '14px', marginTop: '8px', backgroundColor: 'var(--mint)', color: '#000', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' }}>
              {loading ? 'Connexion...' : 'Se connecter'} <ArrowRight size={18} />
            </button>
            <div style={{ textAlign: 'center', marginTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Pas encore de compte ?</span>{' '}
              <button type="button" onClick={() => setIsRegistering(true)} style={{ background: 'none', border: 'none', color: 'var(--mint)', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem' }}>S'inscrire</button>
            </div>
          </form>

        ) : (
          // FORMULAIRE D'INSCRIPTION (MULTI-ÉTAPES)
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {step === 1 && (
              <>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <label style={labelStyle}>Prénom / Pseudo</label>
                    <div style={{ position: 'relative' }}>
                      <User size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input type="text" value={formData.nom} onChange={e => handleInputChange('nom', e.target.value)} required style={inputStyle} />
                    </div>
                  </div>
                  <div style={{ flex: '0 1 100px' }}>
                    <label style={labelStyle}>Âge</label>
                    <input type="number" value={formData.age} onChange={e => handleInputChange('age', parseInt(e.target.value) || 0)} required min="0" max="120" style={{...inputStyle, paddingLeft: '15px'}} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Email</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="email" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} required style={inputStyle} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Mot de passe</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="password" value={formData.password} onChange={e => handleInputChange('password', e.target.value)} required style={inputStyle} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <label style={labelStyle}>Ville de résidence</label>
                    <div style={{ position: 'relative' }}>
                      <MapPin size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <select value={formData.ville_residence} onChange={e => handleInputChange('ville_residence', e.target.value)} required style={inputStyle}>
                        <option value="">Sélectionnez une commune</option>
                        {communes.map((c, i) => <option key={i} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ flex: '1 1 150px' }}>
                    <label style={labelStyle}>Profession</label>
                    <div style={{ position: 'relative' }}>
                      <Briefcase size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input type="text" value={formData.profession} onChange={e => handleInputChange('profession', e.target.value)} style={inputStyle} placeholder="ex: Étudiant" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label style={labelStyle}><Car size={16} style={{display:'inline', verticalAlign:'bottom', marginRight:'5px'}}/>Moyen de transport principal</label>
                  <select value={formData.moyen_transport} onChange={e => handleInputChange('moyen_transport', e.target.value)} style={{...inputStyle, paddingLeft: '15px'}}>
                    <option value="voiture">Voiture</option>
                    <option value="velo">Vélo / Trotinette</option>
                    <option value="transports">Transports en commun</option>
                    <option value="marche">Marche à pied</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}><Users size={16} style={{display:'inline', verticalAlign:'bottom', marginRight:'5px'}}/>Situation familiale</label>
                  <select value={formData.situation_familiale} onChange={e => handleInputChange('situation_familiale', e.target.value)} style={{...inputStyle, paddingLeft: '15px'}}>
                    <option value="solo">Célibataire / Solo</option>
                    <option value="couple">En couple</option>
                    <option value="parent">Parent avec enfant(s)</option>
                    <option value="amis">Colocation / Groupe d'amis régulier</option>
                  </select>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <label style={labelStyle}><Euro size={16} style={{display:'inline', verticalAlign:'bottom', marginRight:'5px'}}/>Budget habituel (Sorties)</label>
                  <select value={formData.budget_sortie} onChange={e => handleInputChange('budget_sortie', e.target.value)} style={{...inputStyle, paddingLeft: '15px'}}>
                    <option value="petit_budget">Petit budget (Étudiant, économe)</option>
                    <option value="intermediaire">Intermédiaire (Plaisir occasionnel)</option>
                    <option value="confort">Confort (Sorties régulières)</option>
                    <option value="luxe">Luxe / Premium (Haut de gamme)</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Régimes alimentaires spécifiques</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {['vegetarien', 'vegan', 'halal', 'sans_gluten', 'sans_lactose'].map(reg => (
                      <label key={reg} style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '100px', cursor: 'pointer', border: formData.regimes_alimentaires.includes(reg) ? '1px solid var(--mint)' : '1px solid transparent' }}>
                        <input type="checkbox" checked={formData.regimes_alimentaires.includes(reg)} onChange={() => handleCheckboxToggle('regimes_alimentaires', reg)} style={{ display: 'none' }} />
                        <span style={{ color: formData.regimes_alimentaires.includes(reg) ? 'var(--mint)' : 'var(--text-light)', fontSize: '0.8rem' }}>
                          {reg.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-light)', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input type="checkbox" checked={formData.besoin_pmr} onChange={e => handleInputChange('besoin_pmr', e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--mint)' }} />
                    <Accessibility size={16} /> Besoin d'accès PMR
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-light)', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input type="checkbox" checked={formData.animaux_compagnie} onChange={e => handleInputChange('animaux_compagnie', e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--mint)' }} />
                    <Heart size={16} /> J'ai un animal de compagnie
                  </label>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div>
                  <label style={labelStyle}><Sun size={16} style={{display:'inline', verticalAlign:'bottom', marginRight:'5px'}}/>Rythme de vie / Sorties</label>
                  <select value={formData.rythme_vie} onChange={e => handleInputChange('rythme_vie', e.target.value)} style={{...inputStyle, paddingLeft: '15px'}}>
                    <option value="matin">Lève-tôt (Matin / Après-midi)</option>
                    <option value="nocturne">Nocturne (Soirée / Nuit)</option>
                    <option value="weekend">Surtout le Week-end</option>
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-light)', cursor: 'pointer', marginTop: '8px', fontSize: '0.9rem' }}>
                  <input type="checkbox" checked={formData.pratique_sport} onChange={e => handleInputChange('pratique_sport', e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--mint)' }} />
                  <Dumbbell size={16} /> Je pratique une activité sportive régulière
                </label>
              </>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              {step > 1 && (
                <button type="button" onClick={() => setStep(step - 1)} style={{ padding: '12px 16px', backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-light)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <ArrowLeft size={16} /> Retour
                </button>
              )}
              <button type="submit" disabled={loading} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', backgroundColor: 'var(--mint)', color: '#000', border: 'none', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer' }}>
                {step < 4 ? 'Étape suivante' : (loading ? 'Création...' : 'Terminer l\'inscription')} {step < 4 && <ArrowRight size={16} />}
              </button>
            </div>
            
            <div style={{ textAlign: 'center', marginTop: '8px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Déjà un compte ?</span>{' '}
              <button type="button" onClick={() => {setIsRegistering(false); setStep(1);}} style={{ background: 'none', border: 'none', color: 'var(--mint)', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem' }}>Se connecter</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
