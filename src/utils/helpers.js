/**
 * Helpers & Utilities pour 44Cityzen (Frontend)
 */

export function getImageUrl(offre) {
  if (!offre) return 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80';
  
  if (offre.lien_image && typeof offre.lien_image === 'string' && offre.lien_image.trim() !== '') {
    return offre.lien_image;
  }
  
  const type = (offre.type_offre || '').toUpperCase();
  const cat = (offre.categorie || '').toLowerCase();
  const desc = (offre.description || '').toLowerCase();
  const nom = (offre.nom || '').toLowerCase();

  // Restauration
  if (type === 'RESTAURANT' || type === 'DEGUSTATION' || cat.includes('restaurant') || cat.includes('restauration') || nom.includes('restaurant') || nom.includes('bistrot')) {
    if (cat.includes('rapide') || cat.includes('truck') || cat.includes('burger') || cat.includes('pizza')) {
      return 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80';
  }
  
  // Hébergement
  if (type === 'HOTEL' || type === 'HEBERGEMENT' || cat.includes('hôtel') || cat.includes('hotel') || cat.includes('camping') || cat.includes('chambre')) {
    if (cat.includes('camping') || cat.includes('nature') || desc.includes('camping')) {
      return 'https://images.unsplash.com/photo-1504280195971-9659f81640cc?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80';
  }
  
  // Culture & Patrimoine
  if (type === 'CULTURE' || type === 'PATRIMOINE' || cat.includes('musée') || cat.includes('château') || cat.includes('art') || cat.includes('histoire') || cat.includes('galerie')) {
    if (cat.includes('château') || nom.includes('château')) {
      return 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=600&q=80';
  }
  
  // Événements
  if (type === 'EVENEMENT' || cat.includes('spectacle') || cat.includes('concert') || cat.includes('festival') || cat.includes('théâtre')) {
    if (cat.includes('électro') || cat.includes('nuit') || cat.includes('danse')) {
      return 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80';
    }
    if (cat.includes('sport') || cat.includes('match')) {
      return 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80';
  }
  
  // Loisirs & Plein air
  if (type === 'LOISIR' || type === 'NATURE' || type === 'ACTIVITE' || cat.includes('parc') || cat.includes('sport') || cat.includes('loisir') || cat.includes('jardin') || cat.includes('balade')) {
    if (cat.includes('eau') || cat.includes('nautique') || cat.includes('mer') || cat.includes('plage')) {
      return 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80';
  }
  
  // Fallback élégant (Nantes - Château des ducs / Erdre)
  return 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80';
}

/**
 * Extraction intelligente du prix d'une offre (analyse du champ tarifs et de la description)
 */
export function extractTarifInfo(offre) {
  if (!offre) return { isFree: false, label: 'Tarif variable', symbol: '€', color: '#64748B', price: null };

  const rawTarif = String(offre.tarifs || '').trim().toLowerCase();
  const rawDesc = String(offre.description || '').toLowerCase();
  const fullText = `${rawTarif} ${rawDesc}`;

  // 1. Gratuité explicite
  if (
    rawTarif.includes('gratuit') || 
    rawTarif.includes('entrée libre') || 
    rawTarif === '0' || 
    rawTarif === '0€' || 
    fullText.includes('gratuit') || 
    fullText.includes('entrée libre') || 
    fullText.includes('entree libre')
  ) {
    return { isFree: true, label: 'Gratuit', symbol: 'Gratuit', color: '#008A3B', price: 0 };
  }

  // 2. Recherche de montants numériques dans tarifs ou description
  const numbersInTarif = rawTarif.match(/\d+([.,]\d+)?/g)?.map(n => parseFloat(n.replace(',', '.'))) || [];
  let foundPrice = numbersInTarif.length > 0 ? numbersInTarif[0] : null;

  if (!foundPrice) {
    // Chercher des patterns "XX €" ou "XX euros" dans la description
    const euroMatches = rawDesc.match(/(\d+([.,]\d+)?)\s*(€|euros?)/);
    if (euroMatches && euroMatches[1]) {
      foundPrice = parseFloat(euroMatches[1].replace(',', '.'));
    }
  }

  if (foundPrice !== null && !isNaN(foundPrice)) {
    if (foundPrice === 0) {
      return { isFree: true, label: 'Gratuit', symbol: 'Gratuit', color: '#008A3B', price: 0 };
    }
    if (foundPrice < 15) {
      return { isFree: false, label: `Dès ${foundPrice}€`, symbol: '€', color: '#008A3B', price: foundPrice, desc: 'Économique' };
    }
    if (foundPrice < 35) {
      return { isFree: false, label: `Dès ${foundPrice}€`, symbol: '€€', color: '#D97706', price: foundPrice, desc: 'Modéré' };
    }
    if (foundPrice < 70) {
      return { isFree: false, label: `Dès ${foundPrice}€`, symbol: '€€€', color: '#EA580C', price: foundPrice, desc: 'Confort' };
    }
    return { isFree: false, label: `Dès ${foundPrice}€`, symbol: '€€€€', color: '#DC2626', price: foundPrice, desc: 'Prestige' };
  }

  // 3. Fallback selon le type d'offre
  if (offre.type_offre === 'CULTURE' || offre.type_offre === 'LOISIR') {
    return { isFree: false, label: 'Tarif municipal / réduit', symbol: '€', color: '#008A3B', price: null, desc: 'Accessible' };
  }

  return { isFree: false, label: 'Sur place / Réservation', symbol: '€€', color: '#64748B', price: null, desc: 'Standard' };
}
