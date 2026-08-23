import React, { useState } from 'react';
import { Send, MapPin, Mail, Phone } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setFormData({ name: '', email: '', message: '' });
    setTimeout(() => setSent(false), 5000);
  };

  const inputStyle = { width: '100%', padding: '15px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'var(--text-light)', fontSize: '1rem', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '50px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--text-light)', marginBottom: '10px' }}>Contactez-nous</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Une question, une suggestion de lieu, ou un bug à signaler ? L'équipe 44Cityzen est à votre écoute !
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
        
        {/* Informations de contact */}
        <div>
          <div style={{ backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', height: '100%' }}>
            <h3 style={{ color: 'var(--mint)', marginTop: 0, marginBottom: '30px', fontSize: '1.4rem' }}>Nos coordonnées</h3>
            
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', marginBottom: '25px' }}>
              <div style={{ backgroundColor: 'var(--mint-transparent)', color: 'var(--mint)', padding: '10px', borderRadius: '12px' }}>
                <MapPin size={24} />
              </div>
              <div>
                <h4 style={{ color: 'var(--text-light)', margin: '0 0 5px 0' }}>Adresse</h4>
                <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                  12 Rue de la Tour d'Auvergne<br/>
                  44200 Nantes, France
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px', marginBottom: '25px' }}>
              <div style={{ backgroundColor: 'var(--mint-transparent)', color: 'var(--mint)', padding: '10px', borderRadius: '12px' }}>
                <Mail size={24} />
              </div>
              <div>
                <h4 style={{ color: 'var(--text-light)', margin: '0 0 5px 0' }}>Email</h4>
                <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                  contact@44cityzen.fr
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
              <div style={{ backgroundColor: 'var(--mint-transparent)', color: 'var(--mint)', padding: '10px', borderRadius: '12px' }}>
                <Phone size={24} />
              </div>
              <div>
                <h4 style={{ color: 'var(--text-light)', margin: '0 0 5px 0' }}>Téléphone</h4>
                <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                  +33 2 40 00 00 00
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div>
          <div style={{ backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <h3 style={{ color: 'var(--mint)', marginTop: 0, marginBottom: '30px', fontSize: '1.4rem' }}>Envoyez un message</h3>
            
            {sent && (
              <div style={{ padding: '15px', backgroundColor: 'rgba(16,185,129,0.1)', border: '1px solid #10b981', color: '#10b981', borderRadius: '12px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Send size={18} /> Votre message a bien été envoyé !
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={labelStyle}>Nom complet</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Adresse Email</label>
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Message</label>
                <textarea rows="5" value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} style={{...inputStyle, resize: 'vertical'}} required />
              </div>
              
              <button type="submit" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '15px', backgroundColor: 'var(--mint)', color: '#000', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', marginTop: '10px' }}>
                <Send size={18} /> Envoyer le message
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
