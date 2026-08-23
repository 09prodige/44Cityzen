# Matrice d'Analyse Préventive des Risques - Méthode AMDEC (Projet 44Cityzen)

L'analyse AMDEC (**Analyse des Modes de Défaillance, de leurs Effets et de leur Criticité**) est l'outil indispensable du Chef de Projet Data & IA pour identifier et prévenir les risques techniques, organisationnels et éthiques du projet **44Cityzen**.

## Échelle d'Évaluation
- **Sévérité (S)** : Impact sur le projet/l'utilisateur (1 = Mineur, 5 = Catastrophique).
- **Occurrence (O)** : Probabilité d'apparition du risque (1 = Très rare, 5 = Quasiment certain).
- **Détectabilité (D)** : Capacité à détecter la défaillance avant ses effets (1 = Détection immédiate, 5 = Indétectable).
- **Indice de Criticité du Risque (ICR)** = $S \times O \times D$ (Plus l'ICR est élevé, plus l'action corrective est prioritaire).

---

## Matrice Détaillée des Risques AMDEC

| ID | Phase / Module | Mode de Défaillance | Cause Racinaire | Effet sur le Projet | S | O | D | ICR | Plan de Prévention & Action Corrective |
|---|---|---|---|---|---|---|---|---|---|
| R1 | Data Engineering | Indisponibilité / Modification de l'API Open Data Nantes | Changement de version d'API (v1 vers v2.1) | Arrêt de la mise à jour des événements | 4 | 3 | 2 | **24** | Mise en place d'un cache local Supabase et secours sur export CSV automatisé |
| R2 | Data Engineering | Coordonnées GPS (lat/lon) manquantes ou corrompues | Saisie incomplète par les organisateurs d'événements | Impossibilité de placer le marqueur sur la carte Folium | 3 | 3 | 2 | **18** | Fallback géocodage via l'API Adresse ban.gouv.fr par nom de commune |
| R3 | Database Cloud | Blocage des insertions par politique Supabase RLS | RLS activé sans politique publique d'écriture | Erreur HTTP 42501 lors du script ETL Python | 4 | 2 | 1 | **8** | Inscription de la commande DDL `ALTER TABLE evenements DISABLE ROW LEVEL SECURITY` dans le script DDL |
| R4 | Machine Learning | Faible pertinence des recommandations (F1-score < 0.3) | Descriptions événements très courtes ou manquantes | Insatisfaction des utilisateurs | 3 | 3 | 2 | **18** | Enrichissement du vecteur textuel (combinaison `nom` + `description` + `categorie` + `ville`) |
| R5 | NLP & Search | Ambiguité sémantique de la requête en langage naturel | Vocabulaire régional ou requête complexe | Mauvaise extraction de la commune/date | 2 | 3 | 2 | **12** | Dictionnaire de synonymes et expressions régulières (Regex) renforcées |
| R6 | RGPD & Éthique | Ingestion involontaire de données personnelles | Champ description contenant des numéros/noms d'organisateurs | Non-conformité avec le RGPD | 5 | 1 | 2 | **10** | Script de nettoyage (regex anonymisation téléphones, emails et noms propres dans ETL) |
| R7 | Front-End & UX | Temps de chargement élevé de la carte Folium | Trop grand nombre de marqueurs affichés simultanément | Dégradation de l'expérience utilisateur | 2 | 3 | 1 | **6** | Limitation du nombre de marqueurs affichés à 50 et clustering géographique |

---

## Synthèse & Pilotage de la Criticité
Les risques **R1** (Modification API) et **R2** (GPS manquants) présentent les ICR les plus élevés (24 et 18). Ils ont fait l'objet d'actions correctives dès le **Sprint 1** avec l'implémentation de la gestion d'erreurs et des valeurs par défaut dans `src/etl/etl_pipeline.py`.
