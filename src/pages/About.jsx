import React from 'react';
import { Map, Users, Star, Info } from 'lucide-react';

export default function About() {
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '50px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--text-light)', marginBottom: '10px' }}>À propos de 44Cityzen</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Redécouvrez la métropole de Nantes et la Loire-Atlantique grâce à la puissance de l'Intelligence Artificielle.
        </p>
      </div>

      <div style={{ 
        width: '100%', height: '350px', 
        backgroundImage: 'url(/loire%20atlantique1.jpg)', 
        backgroundSize: 'cover', backgroundPosition: 'center',
        borderRadius: '24px', marginBottom: '40px',
        boxShadow: '0 15px 30px rgba(0,0,0,0.5)'
      }} />

      <div style={{ backgroundColor: 'var(--bg-card)', padding: '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--mint)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0 }}>
          <Info size={24} /> Notre Mission
        </h2>
        <p style={{ color: 'var(--text-light)', lineHeight: 1.8, fontSize: '1.05rem' }}>
          44Cityzen est né d'une volonté simple : simplifier l'accès à l'offre touristique, culturelle et de loisirs
          sur le département de la Loire-Atlantique. Que vous soyez un habitant historique, un nouvel arrivant ou un touriste de passage,
          notre algorithme d'Intelligence Artificielle étudie vos envies pour vous proposer les meilleures activités locales,
          en exploitant les données libres (Open Data) de Nantes Métropole et de la région Pays de la Loire.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '30px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', backgroundColor: 'var(--mint-transparent)', color: 'var(--mint)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
            <Map size={30} />
          </div>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 10px 0' }}>Hyper-Localisation</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>Des recommandations pertinentes basées sur votre emplacement exact et vos facilités de transport.</p>
        </div>
        
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '30px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
            <Star size={30} />
          </div>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 10px 0' }}>Recommandations IA</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>L'IA Cityzy analyse vos goûts pour vous trouver des pépites uniques, loin des algorithmes classiques.</p>
        </div>

        <div style={{ backgroundColor: 'var(--bg-card)', padding: '30px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
            <Users size={30} />
          </div>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 10px 0' }}>Communauté</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>Un réseau citoyen respectueux des données, axé sur la découverte bienveillante de notre métropole.</p>
        </div>
      </div>
    </div>
  );
}
