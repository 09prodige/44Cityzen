# 📑 Table des Matières Officielle — Mémoire Master 1 (RNCP 37137)
**Titre du Mémoire :** *44Cityzen — Conception, Pilotage et Déploiement d'une Plateforme Décisionnelle et d'un Moteur de Recommandation Touristique Personnalisé basé sur l'Open Data et l'IA en Loire-Atlantique*  
**Auteur :** Jérémie AKWE  
**Formation :** Master 1 Manager de Projets Data & IA — Doranco  
**Date du Snapshot Expérimental Figé :** 22 Août 2026  

---

## PRÉLIMINAIRES
- Résumé exécutif / Abstract (Français & Anglais)
- Remerciements
- Liste des Acronymes et Abréviations (*API, ETL, RLS, NLP, TF-IDF, MAE, RMSE, ROI, AMDEC, RGPD, UVP, WBS, RACI, AI Act...*)
- Liste des Figures et Tableaux

---

## PARTIE 1 : CONTEXTE STRATÉGIQUE, MARCHÉ ET GOUVERNANCE
*Axe de Preuve 1 : Pourquoi ce projet doit-il exister ? (Stratégie & Opportunité Marché)*

### 1. Genèse du Projet et Identité Stratégique
- 1.1 Storytelling et contexte : la valorisation de l'offre territoriale en Loire-Atlantique
- 1.2 Mission, vision et charte de valeurs (*Frugalité, Éthique, Souveraineté Open Data*)
- 1.3 Écosystème local et parties prenantes (Nantes Métropole, Tourisme 44, Collectivités)

### 2. Analyse Stratégique et Étude de Marché
- 2.1 Analyse Macro-environnementale (**PESTEL**)
- 2.2 Analyse Interne et Externe (**Matrice SWOT**)
- 2.3 Benchmark Concurrentiel Structuré (*44Cityzen vs TripAdvisor, Fever, Sortir à Nantes, Le Voyage à Nantes*)
- 2.4 Proposition de Valeur Unique (**UVP**) et Avantages Différenciants

### 3. Gouvernance et Organisation du Projet
- 3.1 Cartographie des Acteurs : Maîtrise d'Ouvrage (MOA) vs Maîtrise d'Œuvre (MOE)
- 3.2 Matrice des Responsabilités (**RACI**)
- 3.3 Posture et Leadership du Chef de Projet Data & IA

---

## PARTIE 2 : PILOTAGE DE PROJET, MÉTHODOLOGIE ET GESTION DES RISQUES
*Axe de Preuve 2 : Comment le projet a-t-il été piloté ? (Méthodologie, Planification & Risques)*

### 4. Cadrage et Démarche Méthodologique
- 4.1 Définition des Objectifs **SMART** et Tableau de Suivi Métier/Data
- 4.2 Triangle d'Or du Projet (*Périmètre, Coûts, Délais*) et Stratégie de *Bootstrapping* (Budget 0,00 €)
- 4.3 Justification du Cycle de Vie Agile Scrum et Rituels d'Équipe

### 5. Structure de Découpage et Planification Opérationnelle
- 5.1 Organigramme des Tâches (**WBS** à 4 niveaux)
- 5.2 Planification des Sprints et Gestion du Backlog (User Stories & Critères d'Acceptation)
- 5.3 Diagramme de **Gantt**, Jalons et Analyse du Chemin Critique

### 6. Gestion des Risques, Éthique et Conformité Réglementaire
- 6.1 Analyse Préventive des Modes de Défaillance (**Matrice AMDEC** incluant le risque de biais sur Y)
- 6.2 Conformité **RGPD** et Matrice des Traitements (*Privacy by Design*)
- 6.3 Éthique de l'IA, Transparence Algorithmique et Alignement avec l'**AI Act européen**

---

## PARTIE 3 : INGÉNIERIE DES DONNÉES (DATA ENGINEERING)
*Axe de Preuve 3 : Comment les données sont-elles collectées, assainies et sécurisées ?*

### 7. Ingestion et Pipeline ETL
- 7.1 Cartographie et Audit des Sources Open Data (*API Nantes Métropole v2.1, OpenAgenda*)
- 7.2 Architecture du Pipeline ETL (`etl_pipeline.py`) : *Extract, Transform, Load*
- 7.3 Traitement des Valeurs Manquantes, Déduplication Sémantique et Encodage UTF-8

### 8. Modélisation et Sécurisation de la Base de Données
- 8.1 Modèle Relationnel des Données (Schéma PostgreSQL / Supabase)
- 8.2 Sécurité d'Accès et Politiques de Filtrage **Row Level Security (RLS)**
- 8.3 Volumétrie Officielle et Traçabilité : Snapshot Expérimental (367 offres) vs Base Live (393 offres)

---

## PARTIE 4 : MODÉLISATION IA — MACHINE LEARNING, DEEP LEARNING & NLP
*Axe de Preuve 3 (suite) : La solution fonctionne-t-elle rigoureusement d'un point de vue scientifique ?*

### 9. Cadre Mathématique et Définition des Variables
- 9.1 Distinction Formelle : $X$ (Entrées), $Y$ (Cible Synthétique), $\hat{Y} = f_\theta(X)$ (Prédiction), Profil dynamique
- 9.2 Construction de la Cible Synthétique ($Y$) :
  $$Y = \text{clip}\Big(2.0 + 1.0 \cdot C + 1.5 \cdot T + \epsilon,\ 1.0,\ 5.0\Big) \quad \text{avec } \epsilon \sim \mathcal{N}(0, 0.5^2)$$
- 9.3 Justification Méthodologique et Limites Documentées du Dataset Synthétique (8 000 interactions)

### 10. Feature Engineering et Protocole Anti-Fuite (Data Leakage)
- 10.1 Vectorisation Sémantique **TF-IDF (1 000 dimensions)**
- 10.2 Features Contextuelles ($C = \text{user\_city\_match}$, $T = \text{user\_tag\_match}$) $\to$ Vecteur $X \in \mathbb{R}^{1002}$
- 10.3 Protocole Strict de Split 70/30 (5 600 train / 2 400 test) avec `TF-IDF fit` sur train exclusivement

### 11. Démarche Expérimentale Comparative : Ridge vs Deep Learning (MLP)
- 11.1 **Question de Recherche Expérimentale** : L'apport du Deep Learning sur données vectorisées
- 11.2 **Modèle A — Régression Ridge** (Production, $\alpha=1.0$) : $R^2 = 0.7805$, $\text{MAE} = 0.3835$, $\text{RMSE} = 0.4744$
- 11.3 **Modèle B — Deep Learning MLPRegressor** (128-64-32, Adam) : $R^2 = 0.7765$, $\text{MAE} = 0.3870$, $\text{RMSE} = 0.4787$
- 11.4 Analyse des Résidus, Distribution des Erreurs et Arbitrage Scientifique (Frugalité, Inférence <1ms, Explicabilité)
- 11.5 Interprétation Épistémologique du $R^2 \approx 0.78$ devant le Jury

### 12. Traitement du Langage Naturel (NLP) et Personnalisation Dynamique
- 12.1 Analyseur d'Intentions (`intent_parser.py`) : Approche Déterministe Frugale et Justification
- 12.2 Mécanisme de Personnalisation en Session : $X_1 \neq X_2 \implies \hat{Y}_1 \neq \hat{Y}_2$ à Poids $\theta$ Figés
- 12.3 Vérification Expérimentale Empirique : Comparaison de Citoyens aux Profils Opposés ($\Delta\hat{Y} = +2.48\text{ pts}$)

---

## PARTIE 5 : RESTITUTION PRODUIT, INDUSTRIALISATION ET BILAN
*Axe de Preuve 4 : La solution répond-elle au besoin métier et comment s'industrialise-t-elle ?*

### 13. Restitution Utilisateur, Business Intelligence et Évaluation Globale
- 13.1 Application Citoyenne React (Interface mobile-first, Onboarding par swipe, Planificateur d'agenda)
- 13.2 Dashboard Décisionnel Streamlit (`dashboard.py`) pour les Décideurs Publics (Mairie, Office de Tourisme)
- 13.3 Matrice d'Évaluation Fonctionnelle Complète du MVP (ETL, Recherche, Profil, Chat, Recommandation, API)

### 14. Architecture Applicative et Déploiement Cloud
- 14.1 Architecture Logique Applicative (React $\to$ API Flask $\to$ Moteur IA / NLP $\to$ Supabase)
- 14.2 Architecture Physique Cloud (Micro-services : Vercel / Render / Streamlit Cloud / Supabase)
- 14.3 Pipeline CI/CD et Sécurisation des Secrets

### 15. Conclusion Générale, Bilan et Perspectives
- 15.1 Bilan de Conformité vis-à-vis des Objectifs SMART Initiaux
- 15.2 Analyse des Écarts, Retours d'Expérience et Conduite du Changement
- 15.3 **Feuille de Route Phase 2** : Apprentissage Continu sur Interactions Réelles (clics, likes, agenda), LLM RAG Local, Expansion Territoriale

---

## 📚 BIBLIOGRAPHIE ET ANNEXES
- Bibliographie Scientifique et Webographie Officielle
- **Annexe A** : Matrice AMDEC Exhaustive et Plans d'Action
- **Annexe B** : Organigramme des Tâches (WBS Détaillé)
- **Annexe C** : Diagramme de Gantt Opérationnel et Jalons
- **Annexe D** : Procès-Verbal d'Audit Cryptographique (SHA-256) et Scripts de Validation
- **Annexe E** : Protocole Expérimental ML et Hyperparamètres
- **Annexe F** : Matrice des Tests Fonctionnels
- **Annexe G** : Extraits de Code Critiques (ETL, Génération Y, Ridge, MLP, IntentParser)
- **Annexe H** : Glossaire Technique et Métier
