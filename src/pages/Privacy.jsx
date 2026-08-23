import React from 'react';
import { Shield, Lock, Eye, Database } from 'lucide-react';

export default function Privacy() {
  const sectionStyle = { backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '30px' };
  const h2Style = { color: 'var(--mint)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0, marginBottom: '20px' };
  const pStyle = { color: 'var(--text-light)', lineHeight: 1.8, fontSize: '1.05rem', margin: 0 };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '50px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--text-light)', marginBottom: '10px' }}>Politique de Confidentialité</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Chez 44Cityzen, la protection de vos données personnelles et le respect de votre vie privée sont au cœur de nos priorités.
        </p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}><Shield size={24} /> Engagement de transparence</h2>
        <p style={pStyle}>
          Cette politique de confidentialité décrit la manière dont 44Cityzen collecte, utilise et protège vos informations.
          L'utilisation de l'intelligence artificielle pour vous fournir des recommandations personnalisées nécessite la collecte
          de certaines préférences (âge, budget, régimes alimentaires). Nous nous engageons à ce que ces données soient utilisées 
          **uniquement** pour améliorer votre expérience locale, et ne soient **jamais** vendues à des tiers à des fins publicitaires.
        </p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}><Database size={24} /> Données collectées</h2>
        <p style={pStyle}>
          Lors de votre inscription et de l'utilisation de l'application, nous collectons les informations suivantes :
        </p>
        <ul style={{ color: 'var(--text-light)', lineHeight: 1.8, fontSize: '1.05rem', marginTop: '15px', paddingLeft: '20px' }}>
          <li><strong>Données de compte :</strong> Email, pseudo, âge.</li>
          <li><strong>Profil psychologique et préférences :</strong> Mode de transport, situation familiale, budget, régimes alimentaires, rythme de vie.</li>
          <li><strong>Historique d'interactions :</strong> Lieux consultés et requêtes effectuées sur le chatbot (Cityzy IA) afin d'affiner l'algorithme de recommandation.</li>
        </ul>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}><Lock size={24} /> Sécurité et Stockage</h2>
        <p style={pStyle}>
          Vos données sont stockées de manière sécurisée en France. Les mots de passe sont hachés et chiffrés.
          Notre architecture (Supabase) respecte les standards stricts de sécurité. L'analyse des données par notre 
          moteur d'Intelligence Artificielle est effectuée de manière anonymisée.
        </p>
      </div>

      <div style={sectionStyle}>
        <h2 style={h2Style}><Eye size={24} /> Vos droits (RGPD)</h2>
        <p style={pStyle}>
          Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez des droits suivants concernant vos données personnelles :
        </p>
        <ul style={{ color: 'var(--text-light)', lineHeight: 1.8, fontSize: '1.05rem', marginTop: '15px', paddingLeft: '20px' }}>
          <li>Droit d'accès et de rectification de votre profil à tout moment via la section "Mon Profil".</li>
          <li>Droit à l'effacement complet de votre compte et de vos données associées.</li>
          <li>Droit à la limitation et à l'opposition du traitement de vos données.</li>
        </ul>
        <p style={{ ...pStyle, marginTop: '20px' }}>
          Pour toute demande relative à vos données personnelles, veuillez nous contacter via notre page de contact ou à l'adresse <strong>privacy@44cityzen.fr</strong>.
        </p>
      </div>
    </div>
  );
}
