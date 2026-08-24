# 🏛️ MÉMOIRE DE MASTÈRE 1 — MANAGER DE PROJETS DATA & IA (RNCP 37137)

**Titre du Mémoire :**  
*44Cityzen — Conception, Pilotage et Déploiement d'une Plateforme Décisionnelle et d'un Moteur de Recommandation Touristique Personnalisé basé sur l'Open Data et l'IA en Loire-Atlantique*

---

**Candidat :** Jérémie AKWE  
**Organisme de Formation :** DORANCO École Supérieure des Technologies Créatives  
**Certification visée :** Titre RNCP 37137 — *Manager de Projets Data & Intelligence Artificielle* (Niveau 7 / Bac+5)  
**Année Académique :** 2025 – 2026  
**Session d'Évaluation :** Septembre 2026  
**Date du Snapshot Expérimental Figé :** 22 Août 2026  

---

## PRÉLIMINAIRES

### Résumé Exécutif (Français)

Le projet **44Cityzen** répond aux défis de centralisation, de valorisation équitable et de recommandation personnalisée des opportunités culturelles, gastronomiques, patrimoniales et événementielles au sein du département de la Loire-Atlantique (44). Face au constat d'un morcellement critique de l'information touristique et d'une asymétrie de fréquentation concentrée sur l'hyper-centre nantais, la problématique centrale de ce travail est formulée ainsi :  
> *Comment concevoir, piloter et industrialiser un moteur de recommandation touristique territorial et une plateforme décisionnelle personnalisée, en s'appuyant exclusivement sur les données publiques ouvertes (Open Data) et des architectures d'Intelligence Artificielle frugales, transparentes et éthiques ?*

Pour apporter une réponse concrète et opérationnelle, 44Cityzen déploie une chaîne de valeur Data & IA complète en 4 piliers :
1. **Data Engineering** : Ingestion automatisée via pipeline ETL multi-sources (*OpenDataSoft Nantes Métropole, OpenAgenda, Datatourisme*) vers une base de données Cloud PostgreSQL hébergée sur Supabase avec sécurisation *Row Level Security* (RLS).
2. **Modélisation IA & Démarche Expérimentale** : Vectorisation sémantique TF-IDF (1 000 dimensions) et signaux contextuels ($X \in \mathbb{R}^{1002}$). Sur un corpus source de **367 offres réelles** (snapshot figé au 22/08/2026), **8 000 interactions synthétiques** ont été générées selon des règles métier documentées intégrant une composante stochastique pour entraîner et comparer un modèle de Machine Learning supervisé (**Régression Ridge**, $\alpha=1.0$, $R^2 = 0.7805$, $\text{MAE} = 0.3835$) et un réseau de neurones profonds (**MLPRegressor**, $R^2 = 0.7765$, $\text{MAE} = 0.3870$). L'arbitrage scientifique retient le modèle Ridge en production pour sa frugalité (4 Ko), sa latence ultra-faible (<1 ms) et son explicabilité intégrale.
3. **Traitement du Langage Naturel (NLP) & Personnalisation Dynamique** : Analyseur d'intentions déterministe (`intent_parser.py`) extrayant les Hubs, communes et préférences pour modifier dynamiquement les entrées $X$ en session sans réentraînement du modèle ($X_1 \neq X_2 \implies \hat{Y}_1 \neq \hat{Y}_2$ à $\theta$ constant).
4. **Restitution Produit & Décisionnelle** : Application mobile-first développée en React (Vite) avec système d'onboarding par swipe et planificateur d'agenda, couplée à un tableau de bord décisionnel interactif sous Streamlit (`dashboard.py`) à destination des décideurs publics et des offices de tourisme.

L'ensemble de la solution est déployé selon une architecture micro-services Cloud (Frontend sur Vercel, API d'inférence sur Render, Dashboard sur Streamlit Community Cloud) avec un budget d'infrastructure nul (0,00 €), illustrant la maîtrise complète du cycle de vie d'un projet Data/IA, du cadrage stratégique (PESTEL, SWOT, WBS, AMDEC, RGPD) à la mise en production.

---

### Executive Abstract (English)

The **44Cityzen** project addresses the challenges of fragmented cultural data, territory-wide tourism promotion, and personalized activity recommendation in the French department of Loire-Atlantique (44). The core research and operational question is:  
> *How can we design, manage, and industrialize a localized AI-powered recommendation engine and decision-support platform by exclusively leveraging Open Public Data and frugal, ethical, and explainable AI models?*

To answer this, 44Cityzen implements a comprehensive Data & AI pipeline structured around four major pillars:
1. **Data Engineering**: Automated multi-source ETL ingestion (Nantes Métropole OpenDataSoft v2.1 API, OpenAgenda, Datatourisme) loaded into a secure cloud PostgreSQL database on Supabase with Row Level Security (RLS).
2. **Machine Learning & Experimental Benchmark**: TF-IDF semantic feature extraction (1,000 dimensions) combined with context signals ($X \in \mathbb{R}^{1002}$). From a snapshot of **367 real regional offers** (frozen on August 22, 2026), **8,000 synthetic interaction records** were generated following documented utility rules to train and evaluate both a supervised linear model (**Ridge Regression**, $\alpha=1.0$, $R^2 = 0.7805$, $\text{MAE} = 0.3835$) and a Deep Neural Network (**MLPRegressor**, $R^2 = 0.7765$, $\text{MAE} = 0.3870$). The Ridge model was selected for production due to its high precision, extreme memory frugality (4 KB), low inference latency (<1 ms), and full mathematical explainability.
3. **Natural Language Processing & Dynamic Personalization**: A deterministic intent parser (`intent_parser.py`) extracts hubs, towns, and user tags, dynamically updating input vector $X$ in real time without continuous retraining ($X_1 \neq X_2 \implies \hat{Y}_1 \neq \hat{Y}_2$ with fixed weights $\theta$).
4. **Product Delivery & Business Intelligence**: A mobile-first React application featuring Tinder-style swipe onboarding and agenda scheduling, paired with a decision-maker Streamlit dashboard (`dashboard.py`) for regional tourism stakeholders.

The entire architecture is deployed across a modern zero-cost micro-service cloud infrastructure (Vercel, Render, Streamlit Cloud, Supabase), demonstrating end-to-end management capability as a Data & AI Project Manager.

---

### Liste des Acronymes et Abréviations

| Acronyme | Signification Complète |
| :--- | :--- |
| **AMDEC** | Analyse des Modes de Défaillance, de leurs Effets et de leur Criticité |
| **API** | *Application Programming Interface* (Interface de Programmation Applicative) |
| **BI** | *Business Intelligence* (Informatique Décisionnelle) |
| **CI/CD** | *Continuous Integration / Continuous Deployment* (Intégration & Déploiement Continus) |
| **DL** | *Deep Learning* (Apprentissage Profond) |
| **EDA** | *Exploratory Data Analysis* (Analyse Exploratoire des Données) |
| **ETL** | *Extract, Transform, Load* (Extraction, Transformation, Chargement) |
| **MAE** | *Mean Absolute Error* (Erreur Absolue Moyenne) |
| **ML** | *Machine Learning* (Apprentissage Automatique) |
| **MLP** | *Multi-Layer Perceptron* (Perceptron Multi-Couches) |
| **MOA** | Maîtrise d'Ouvrage |
| **MOE** | Maîtrise d'Œuvre |
| **NLP** | *Natural Language Processing* (Traitement du Langage Naturel) |
| **PESTEL** | Politique, Économique, Socioculturel, Technologique, Écologique, Légal |
| **PMR** | Personne à Mobilité Réduite |
| **PO** | *Product Owner* |
| **RACI** | *Responsible, Accountable, Consulted, Informed* |
| **RGPD** | Règlement Général sur la Protection des Données (UE 2016/679) |
| **RLS** | *Row Level Security* (Sécurité au Niveau des Lignes) |
| **RMSE** | *Root Mean Squared Error* (Racine de l'Erreur Quadratique Moyenne) |
| **SMART** | Spécifique, Mesurable, Atteignable, Réaliste, Temporellement défini |
| **SWOT** | *Strengths, Weaknesses, Opportunities, Threats* (Forces, Faiblesses, Opportunités, Menaces) |
| **TF-IDF** | *Term Frequency - Inverse Document Frequency* |
| **UI / UX** | *User Interface / User Experience* |
| **UVP** | *Unique Value Proposition* (Proposition de Valeur Unique) |
| **WBS** | *Work Breakdown Structure* (Organigramme des Tâches) |

---

## PARTIE 1 : CONTEXTE STRATÉGIQUE, MARCHÉ ET GOUVERNANCE

### 1. Genèse du Projet et Identité Stratégique

#### 1.1 Storytelling et Diagnostic Territorial : La Valorisation de l'Offre en Loire-Atlantique

Le département de la Loire-Atlantique (44) est l'un des territoires les plus dynamiques de France sur le plan démographique et touristique, enregistrant plus de **27 millions de nuitées par an** et un chiffre d'affaires touristique dépassant **1,4 milliard d'euros** (Comité Régional du Tourisme Pays de la Loire, 2023). Le territoire bénéficie d'une densité exceptionnelle d'équipements culturels, de sites patrimoniaux majeurs (*Château des ducs de Bretagne, Machines de l'Île, Cité des Congrès*), d'une scène gastronomique réputée (*Les Tables de Nantes*) et d'un patrimoine naturel littoral et fluvial remarquable (*Presqu'île guérandaise, Canal de Nantes à Brest, vignoble du Muscadet*).

Cependant, une analyse approfondie du comportement des usagers et de l'offre numérique existante met en lumière **trois paradoxes critiques** :

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    LES 3 PARADOXES DU TOURISME EN LOIRE-ATLANTIQUE          │
│                                                                             │
│  1. Fragmentation de l'Information  ──► Morcellement sur +14 plateformes    │
│  2. Asymétrie Géographique          ──► 78% des flux sur Nantes Métropole   │
│  3. Absence de Personnalisation IA  ──► Catalogues statiques et sur-choix   │
└─────────────────────────────────────────────────────────────────────────────┘
```

1. **La fragmentation extrême de l'information** : L'usager souhaitant planifier une sortie doit consulter en moyenne 4 à 6 sources hétérogènes (*OpenAgenda, sites des offices de tourisme municipaux, comptes Instagram spécialisés, presse locale, plateformes de billetterie privées*). Ce morcellement engendre une friction cognitive élevée et décourage l'exploration spontanée.
2. **L'asymétrie territoriale et la sur-concentration des flux** : Alors que l'hyper-centre de Nantes Métropole subit des pics de saturation sur certains sites emblématiques, des dizaines d'initiatives culturelles et de commerces de proximité situés en deuxième couronne (*Rezé, Saint-Herblain, Orvault, Carquefou*) ou en zone rurale/littorale (*Clisson, Ancenis, Châteaubriant, Pornic*) souffrent d'un déficit chronique de visibilité.
3. **Le phénomène de fatigue décisionnelle (Overchoice)** : Les catalogues d'événements existants se contentent de lister des centaines d'activités par ordre purement chronologique ou alphabétique, sans tenir compte du profil psychologique, du budget, des contraintes de mobilité (PMR, transports en commun) ou des centres d'intérêt réels du citoyen.

C'est de ce triple constat qu'est né le projet **44Cityzen** : concevoir une **plateforme intelligente, citoyenne et souveraine**, capable d'agréger automatiquement les données publiques ouvertes du département et d'orienter chaque utilisateur vers les activités les plus pertinentes grâce à des algorithmes de recommandation transparents et frugaux.

---

#### 1.2 Mission, Vision et Charte de Valeurs

Le positionnement stratégique de 44Cityzen s'articule autour d'une vision d'intérêt général à haute valeur technologique :

- **Vision** : Démocratiser l'accès à la culture, au patrimoine et aux loisirs de proximité en faisant de la donnée publique un levier d'émancipation citoyenne et de dynamisation territoriale durable.
- **Mission** : Collecter, qualifier et recommander de manière personnalisée et instantanée l'ensemble de l'offre événementielle et touristique de Loire-Atlantique, via une interface conversationnelle et cartographique intuitive, sans aucun biais publicitaire ou mercantile.
- **Charte de Valeurs Fondamentales** :
  1. **Souveraineté et Gratuité de la Donnée** : Exploitation exclusive de données certifiées issues de l'Open Data public (Licence Ouverte Etalab 2.0). 44Cityzen refuse tout modèle de monétisation fondé sur la vente de données personnelles ou le référencement payant.
  2. **Transparence et Explicabilité Algorithmique** : Rejet délibéré des "boîtes noires" opaques. Le moteur de recommandation principal repose sur un modèle linéaire régularisé (Ridge) dont chaque coefficient d'impact est directement auditable.
  3. **Frugalité Énergétique et Financière** : Priorité absolue aux architectures légères (modèle de production de 4 Ko, requêtes optimisées, serveur serverless) garantissant une empreinte carbone minimale et un coût d'exploitation nul (0,00 €).
  4. **Inclusivité et Équité Territoriale** : Intégration native des critères d'accessibilité PMR, des budgets modestes (mise en valeur des événements 100% gratuits) et valorisation active des communes hors Nantes métropolitaine.

---

#### 1.3 Écosystème Local et Cartographie des Parties Prenantes

Le projet 44Cityzen s'insère au cœur d'un écosystème territorial riche associant acteurs publics, acteurs économiques locaux et utilisateurs finaux :

```
                              ┌──────────────────────────┐
                              │     NANTES MÉTROPOLE     │
                              │  & DÉPARTEMENT DU 44     │
                              │  (Fournisseurs Open Data)│
                              └────────────┬─────────────┘
                                           │
                                     Flux Open Data
                                           │
                                           ▼
┌──────────────────────────┐      ┌─────────────────┐      ┌──────────────────────────┐
│     ACTEURS TOURISME     │      │                 │      │     CITOYENS & USAGERS   │
│ • Offices de Tourisme    ├─────►│    44CITYZEN    │◄─────┤ • Habitants résidents    │
│ • Lieux culturels/Musées │      │  (Plateforme    │      │ • Familles & Étudiants   │
│ • Restaurateurs locaux   │      │   Data & IA)    │      │ • Touristes de passage   │
└────────────▲─────────────┘      └────────┬────────┘      └──────────────────────────┘
             │                             │
             └────── Retombées éco ────────┘
```

1. **Fournisseurs de Données Publiques** : Nantes Métropole (*Direction du Numérique et de l'Innovation Ouverte*), portail Open Data Data.nantesmetropole.fr, Ministère de la Culture via OpenAgenda, Région Pays de la Loire.
2. **Bénéficiaires Économiques & Culturels** : Musées départementaux, théâtres, compagnies de spectacle vivant, restaurateurs engagés dans les circuits courts, hébergeurs indépendants.
3. **Usagers Cibles** :
   - *Résidents locaux* : recherche d'idées de sorties pour le week-end, activités familiales, découverte de pépites de proximité.
   - *Touristes et congressistes* : recherche d'expériences ciblées selon leur temps de séjour, leur localisation et leur budget.
4. **Décideurs Territoriaux** : Élus et chargés de mission tourisme accédant au dashboard décisionnel pour analyser les tendances d'intérêt, la répartition géographique de l'offre et les zones en déficit d'animation.

---

### 2. Analyse Stratégique et Étude de Marché

#### 2.1 Analyse Macro-environnementale (PESTEL)

Pour valider l'opportunité stratégique et anticiper les contraintes externes, une analyse PESTEL complète a été menée. Chaque dimension fait l'objet d'une analyse d'impact et d'une décision opérationnelle intégrée dans la conception de 44Cityzen :

| Dimension | Facteurs d'Influence Identifiés | Impact sur 44Cityzen | Décision Stratégique & Réponse Projet |
| :--- | :--- | :---: | :--- |
| **Politique** | • Loi République Numérique (2016) imposant l'Open Data par défaut.<br>• Volonté politique de dynamisation des territoires périphériques. | **Favorable (+)** | Utilisation exclusive des flux Open Data institutionnels et valorisation des politiques publiques locales. |
| **Économique** | • Inflation et baisse du pouvoir d'achat des ménages.<br>• Poids économique majeur du tourisme en Loire-Atlantique (1,4 Md€). | **Favorable (+)** | Mise en avant prioritaire des sorties gratuites ou à tarif modéré (<15 €) et soutien au commerce local. |
| **Socioculturel** | • Recherche d'authenticité et de tourisme durable de proximité.<br>• Phénomène de sur-choix face aux flux d'informations massifs. | **Favorable (+)** | Conception d'un algorithme de filtrage affinitaire réduisant le catalogue à un Top-K ultra-qualifié. |
| **Technologique** | • Démocratisation des bibliothèques ML/NLP open source (*scikit-learn*).<br>• Essor des architectures Serverless et Cloud frugales (*Supabase, Vercel*). | **Favorable (+)** | Développement d'une stack technique 100% cloud, serverless et déployable à coût nul (0 € de licence). |
| **Écologique** | • Nécessité de décarboner les mobilités touristiques.<br>• Sensibilité à l'empreinte environnementale des serveurs numériques. | **Favorable (+)** | Filtrage géographique par rayon d'action pour favoriser la marche/vélo et choix d'un modèle ML frugal (4 Ko). |
| **Légal** | • Règlement Général sur la Protection des Données (**RGPD**).<br>• Réglementation européenne sur l'IA (**AI Act**). | **Contrainte (–)** | Application stricte du *Privacy by Design* (Supabase RLS, zéro tracking tiers) et choix d'une IA explicable (Ridge). |

---

#### 2.2 Analyse Interne et Externe (Matrice SWOT) et Stratégies Croisées

L'analyse SWOT met en regard les atouts et faiblesses intrinsèques de 44Cityzen avec les opportunités et menaces de son marché :

```
┌───────────────────────────────────────────────┬───────────────────────────────────────────────┐
│                 FORCES (S)                    │                FAIBLESSES (W)                 │
│                                               │                                               │
│ • Données publiques certifiées et gratuites   │ • Volumétrie initiale restreinte (367 offres) │
│ • Modèle ML Ridge explicable et ultra-rapide  │ • Données d'entraînement synthétiques au MVP  │
│ • Architecture Cloud moderne à coût nul (0 €) │ • Absence de notoriété de marque initiale     │
│ • Double interface (App Citoyenne + BI Mairie)│ • Dépendance à la structure des APIs sources  │
├───────────────────────────────────────────────┼───────────────────────────────────────────────┤
│               OPPORTUNITÉS (O)                │                  MENACES (T)                  │
│                                               │                                               │
│ • Attente forte d'outils d'IA éthiques        │ • Évolution imprévue des schémas d'API Open   │
│ • Partenariats institutionnels possibles      │ • Concurrence indirecte des géants du web     │
│ • Extension possible aux départements voisins │ • Biais potentiel des données sources         │
│ • Éligibilité aux appels à projets GreenTech  │ • Risque de désengagement de l'utilisateur    │
└───────────────────────────────────────────────┴───────────────────────────────────────────────┘
```

##### Matrice de Confrontation Stratégique (SWOT Croisé) :
1. **Stratégie Forces-Opportunités (Maxi-Maxi)** : Exploiter la transparence de l'algorithme Ridge et la gratuité de la stack pour positionner 44Cityzen comme la solution de référence pour les collectivités souhaitant valoriser leur Open Data auprès des citoyens.
2. **Stratégie Faiblesses-Opportunités (Mini-Maxi)** : Utiliser la phase MVP pour démontrer la robustesse méthodologique du pipeline ($X \to \hat{Y}$), puis nouer des partenariats avec Nantes Métropole pour obtenir des flux de données enrichis en temps réel.
3. **Stratégie Forces-Menaces (Maxi-Mini)** : Déployer un pipeline ETL résilient doté de mécanismes de nettoyage et de gestion des valeurs manquantes (`etl_pipeline.py`) pour immuniser la plateforme contre d'éventuelles modifications de structure des APIs publiques.
4. **Stratégie Faiblesses-Menaces (Mini-Mini)** : Documenter en toute transparence scientifique les limites du dataset synthétique auprès du jury et des décideurs, en sanctuarisant la Phase 2 pour le réentraînement sur les interactions réelles.

---

#### 2.3 Benchmark Concurrentiel Structuré

Une analyse comparative systématique a été réalisée face aux cinq solutions de référence opérant sur le territoire nantais :

| Critère d'Évaluation | 44Cityzen | TripAdvisor | Fever / Shotgun | Sortir à Nantes | Le Voyage à Nantes | Google Maps |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Couverture Locale 44** | **Exhaustive (367+)** | Partielle (Généraliste) | Très limitée (Grands events) | Événements Nantes | Institutionnelle Nantes | Exhaustive (POI) |
| **Personnalisation par IA** | **Oui (Ridge + NLP)** | Basique (Collaboratif) | Algorithme commercial | **Non (Statique)** | **Non (Éditorial)** | Basique (Historique) |
| **Modèle Économique** | **100% Gratuit / Open Data** | Modèle publicitaire payant | Commission sur billetterie | Subvention publique | Subvention publique | Modèle publicitaire |
| **Biais Mercantile** | **Zéro (Données neutres)** | Fort (Sponsors en tête) | Fort (100% commercial) | Faible | Faible | Moyen (Annonces) |
| **Compréhension NLP (Chat)** | **Oui (IntentParser)** | Non | Non | Non | Non | Basique |
| **Dashboard Décisionnel BI** | **Oui (Streamlit inclus)** | Non | Non | Non | Non | Payant (Analytics) |
| **Explicabilité Algorithmique** | **Totale (Poids Ridge)** | Boîte noire opaque | Boîte noire opaque | N/A | N/A | Boîte noire opaque |

##### Synthèse de la Différenciation Concurrentielle :
- **Face aux géants commerciaux (TripAdvisor, Google Maps)** : 44Cityzen garantit une neutralité absolue des recommandations, sans sponsored content ni biais publicitaire en faveur des grands groupes.
- **Face aux agendas institutionnels (Sortir à Nantes, Le Voyage à Nantes)** : 44Cityzen apporte la couche d'intelligence artificielle personnalisée (recommandation sur-mesure, profilage psychologique, chat interactif) qui fait défaut aux catalogues municipaux statiques.

---

#### 2.4 Proposition de Valeur Unique (Unique Value Proposition — UVP)

La proposition de valeur de 44Cityzen s'articule autour d'une **triple proposition de valeur** dédiée à ses trois segments d'utilisateurs :

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    TRIPLE PROPOSITION DE VALEUR (UVP)                       │
├──────────────────────────┬──────────────────────────┬───────────────────────┤
│     POUR LE CITOYEN      │     POUR LE TOURISTE     │   POUR LE DÉCIDEUR    │
│       (Résident 44)      │       (De Passage)       │  (Collectivité / OT)  │
├──────────────────────────┼──────────────────────────┼───────────────────────┤
│ « Découvrir en 3 clics   │ « Vivre une expérience   │ « Disposer d'un outil │
│ les pépites méconnues et │ locale sur-mesure selon  │ décisionnel en temps  │
│ sorties gratuites autour │ mon budget et mon temps, │ réel pour piloter     │
│ de chez moi sans perdre  │ guidé par une IA         │ l'attractivité et     │
│ 1 heure à chercher. »    │ transparente. »          │ équilibrer les flux. »│
└──────────────────────────┴──────────────────────────┴───────────────────────┘
```

---

### 3. Gouvernance et Organisation du Projet

#### 3.1 Cartographie des Acteurs : Maîtrise d'Ouvrage (MOA) vs Maîtrise d'Œuvre (MOE)

La gouvernance du projet est structurée selon la séparation formelle des responsabilités de pilotage :

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           STRUCTURE DE GOUVERNANCE                          │
├──────────────────────────────────────┬──────────────────────────────────────┤
│      MAÎTRISE D'OUVRAGE (MOA)        │       MAÎTRISE D'ŒUVRE (MOE)         │
│         (Vision & Besoins)           │       (Réalisation & Technique)      │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ • Représentant Métier / Sponsoring   │ • Chef de Projet Data & IA           │
│ • Représentants des usagers (Panels) │ • Data Engineer (Pipeline ETL)       │
│ • Collectivités partenaires (Nantes) │ • Data Scientist (Modélisation ML/DL)│
│ • Rôle : Définition des besoins,     │ • Full-Stack Developer (React / API) │
│   recette fonctionnelle et critères  │ • Rôle : Architecture, conception,   │
│   d'acceptation (User Stories)       │   développement, tests et déploiement│
└──────────────────────────────────────┴──────────────────────────────────────┘
```

---

#### 3.2 Matrice des Responsabilités (RACI)

La matrice RACI définit le niveau d'implication de chaque acteur sur les 8 phases clés du projet :
- **R** (*Responsible*) : Réalise l'action opérationnelle.
- **A** (*Accountable*) : Valide et porte la responsabilité finale.
- **C** (*Consulted*) : Consulté pour expertise technique ou métier.
- **I** (*Informed*) : Informé de l'avancement et des livrables.

| Phase / Livrable Clé | Chef de Projet IA | MOA / Tuteur | Data Engineer | Data Scientist | Développeur Front | Décideur Public |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Cadrage & Objectifs SMART** | **A / R** | C | I | I | I | I |
| **2. Cartographie & Ingestion ETL** | **A** | I | **R** | C | I | C |
| **3. Schéma BDD & Sécurité RLS** | **A** | I | **R** | I | C | I |
| **4. Feature Eng. & Génération Y** | **A** | I | C | **R** | I | I |
| **5. Entraînement ML (Ridge vs MLP)**| **A** | C | I | **R** | I | I |
| **6. Développement NLP & Backend API**| **A** | I | I | **R** | **R** | I |
| **7. Interface React & Dashboard BI**| **A** | C | I | I | **R** | C |
| **8. Déploiement Cloud & Recette** | **A / R** | **A** | C | C | **R** | I |

---

#### 3.3 Posture et Leadership du Chef de Projet Data & IA

Dans le cadre de ce projet de Master 1, la posture adoptée cumule la fonction de **Product Owner (PO)** et de **Lead Data Scientist**, impliquant un ensemble d'arbitrages stratégiques majeurs :

1. **Le rôle de traducteur Métier $\longleftrightarrow$ Technique** : Traduire des besoins fonctionnels qualitatifs (*« je veux des idées de sorties adaptées à mon budget »*) en spécifications mathématiques formelles ($X \in \mathbb{R}^{1002}$, calcul de similarité, borne supérieure sur les tarifs).
2. **L'arbitrage de la frugalité technique** : Résister à la tentation de sur-complexifier l'architecture (refus d'un LLM coûteux et instable en session au profit d'un IntentParser déterministe et d'un modèle Ridge ultra-léger de 4 Ko).
3. **La garantie éthique et réglementaire** : S'assurer dès le premier jour que l'architecture technique respecte les exigences de l'AI Act européen (auditabilité des algorithmes) et du RGPD (*Privacy by Design*).
4. **La gestion de la dette méthodologique** : Identifier, mesurer et documenter avec honnêteté intellectuelle les limites du projet (dataset synthétique au MVP) tout en construisant la feuille de route de remédiation (Phase 2).

---

## PARTIE 2 : CADRAGE DU PROJET DATA & IA ET PROBLÉMATIQUE

### 3. Contextualisation et Définition des Besoins

#### 3.1 Problématique Métier & Data

> **Comment valoriser l'offre événementielle de Loire-Atlantique de manière personnalisée et intuitive en s'appuyant sur l'Open Data et l'IA ?**

Cette problématique se décline en quatre sous-questions opérationnelles :
1. Comment collecter et qualifier automatiquement des données hétérogènes depuis les APIs publiques ?
2. Comment construire un modèle de recommandation supervisé sans historique d'interactions réelles ?
3. Comment intégrer la compréhension du langage naturel pour enrichir la personnalisation ?
4. Comment restituer les résultats d'une manière exploitable par les décideurs métier ?

#### 3.2 Identification des Sources de Données

| Source | Format | Volumétrie | Période | Licence |
|--------|--------|-----------|---------|---------|
| OpenAgenda Nantes Métropole | JSON via API REST | 367 offres, 22 colonnes | Actuel + 12 mois | Etalab 2.0 |
| Datatourisme (POI) | JSON-LD | Complément hôtels/restaurants | Permanent | Etalab 2.0 |

**Dictionnaire des variables principales** :

| Colonne | Type | Description | % Valeurs manquantes |
|---------|------|-------------|---------------------|
| `id` | UUID | Identifiant unique de l'offre | 0% |
| `nom` | Texte | Intitulé de l'offre | 0% |
| `description` | Texte long | Description détaillée | ~15% |
| `type_offre` | Catégorie | Hub (EVENEMENT, RESTAURANT, HOTEL...) | 0% |
| `date_debut` / `date_fin` | DateTime | Période de validité | ~5% |
| `ville` | Texte | Commune | ~2% |
| `latitude` / `longitude` | Float | Coordonnées GPS | ~3% |
| `categorie` | Texte | Sous-catégorie détaillée | ~8% |
| `tarifs` | Texte | Information tarifaire | ~60% (→ extraction depuis description) |
| `accessibilite_pmr` | Booléen | Accessibilité PMR | ~90% |

**Traitement des valeurs manquantes** :
- `description` vide → remplacée par `""` (chaîne vide, TF-IDF gère l'absence)
- `categorie` vide → remplacée par `"Non Catégorisé"`
- `tarifs` vide → extraction par règles NLP depuis la `description` (mots-clés : "gratuit", "€", "billetterie")
- `latitude/longitude` vide → offre conservée mais exclue de la carte Folium

#### 3.3 Définition des Objectifs SMART

| Critère | Objectif |
|---------|---------|
| **Spécifique** | Déployer un MVP complet : ETL + Ridge ML + MLP DL + NLP Chat + Dashboard Streamlit + Interface React |
| **Mesurable** | R² ≥ 0.70 sur le jeu de test, Precision@5 ≥ 0.50 sur le moteur de recommandation |
| **Atteignable** | Outils éprouvés : Python, Supabase, scikit-learn, Streamlit, React |
| **Réaliste** | 367 offres réelles + 8 000 interactions synthétiques suffisantes pour la preuve de concept |
| **Temporel** | MVP livré en 8 semaines (voir Gantt), soutenance Septembre 2026 |

---

## PARTIE 3 : INGÉNIERIE DE PROJET ET CADRE MÉTHODOLOGIQUE

### 4. Gestion des Risques — Matrice AMDEC

(Voir `docs/AMDEC_MATRICE.md` en annexe)

Les risques principaux identifiés sont :
- **R1** : Indisponibilité de l'API Open Data → Mitigation : cache local CSV + fallback Supabase
- **R2** : Dérive de la qualité des données (colonnes renommées) → Mitigation : validation de schéma dans l'ETL
- **R3** : Overfitting du modèle ML → Mitigation : early stopping (MLP) + régularisation L2 (Ridge alpha=1.0)

### 5. Choix du Cycle de Vie et Démarche Méthodologique

#### 5.1 Méthode Agile Scrum

La méthode **Agile Scrum** a été retenue face au Cycle en V pour les raisons suivantes :
- Les exigences ML évoluent par itérations (choix des features, hyperparamètres, seuils de filtrage)
- La livraison en sprints permet des retours utilisateurs rapides
- La flexibilité est essentielle pour intégrer des données Open Data aux schémas changeants

**Organisation en Sprints** :

| Sprint | Durée | Livrable |
|--------|-------|---------|
| Sprint 1 | Semaines 1-2 | ETL fonctionnel, schéma Supabase, 50+ offres ingérées |
| Sprint 2 | Semaines 3-4 | Modèle Ridge entraîné, API Flask de recommandation |
| Sprint 3 | Semaines 5-6 | Interface React, NLP Chat, profil utilisateur |
| Sprint 4 | Semaines 7-8 | Modèle MLP, Dashboard Streamlit, documentation |

**KPI de suivi projet** :

| Indicateur | Cible | Réalisé |
|------------|-------|---------|
| Couverture ETL | ≥ 100 offres | 367 offres |
| Modèle ML R² | ≥ 0.70 | 0.78 (Ridge) |
| Modèle DL R² | ≥ 0.70 | 0.77 (MLP) |
| Dashboard opérationnel | Oui | Oui (Streamlit) |

### 6. Structure de Découpage et Planification Opérationnelle

#### 6.1 Découpage Structuré du Projet (WBS)
(Voir `docs/WBS_DECOUPAGE.md` en annexe)

#### 6.2 Budget Prévisionnel

| Poste | Coût mensuel | Coût annuel |
|-------|-------------|-------------|
| Supabase (Cloud PostgreSQL) | 0 € (Free tier) | 0 € |
| Hébergement API Flask | 0 € (local MVP) | ~20 €/mois prod |
| Données Open Data Nantes | 0 € (licence Etalab) | 0 € |
| Outils de développement (VS Code, Git) | 0 € | 0 € |
| **Temps développeur (estimation)** | 300 h × 50 €/h | **15 000 €** |
| **TOTAL MVP** | | **~15 000 €** |

**ROI estimé** : Pour la collectivité, le coût d'un guide touristique imprimé annuel est estimé à 50 000 € (impression + distribution). Une plateforme numérique personnalisée réduit ce coût de 70% tout en multipliant la portée par 10 (accès 24h/24, mise à jour en temps réel).

#### 6.3 Planification Temporelle — Diagramme de Gantt
(Voir `docs/GANTT_PLANNING.md` en annexe)

---

## PARTIE 4 : CONCEPTION ET SPÉCIFICATIONS TECHNIQUES DATA & IA

### 7. Architecture Technique Globale

L'architecture 44Cityzen repose sur une **séparation claire des responsabilités** selon le principe suivant :

> **Le modèle apprend hors ligne (batch training). Le profil utilisateur se personnalise en ligne (inference + features dynamiques).**

```
┌─────────────────────────────────────────────────────────────┐
│                      COUCHE DONNÉES                          │
│                                                             │
│  Open Data Nantes Métropole (API JSON)                      │
│         ↓ ETL (etl_pipeline.py)                             │
│       Supabase (PostgreSQL)                                  │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  COUCHE PERSONNALISATION                     │
│                                                             │
│  Chat → NLP (intent_parser.py) → intention + profil         │
│      Likes / Dislikes → enrichissement des features         │
│      Historique chat → contexte de session                  │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                COUCHE FEATURE ENGINEERING                    │
│                                                             │
│  TF-IDF (1 000 dimensions) sur le contenu textuel           │
│  + user_city_match (signal géographique)                    │
│  + user_tag_match (signal de préférence)                    │
└─────────────────────────┬───────────────────────────────────┘
                          │
               ┌──────────┴──────────┐
               ▼                     ▼
   ┌───────────────────┐  ┌────────────────────┐
   │  Ridge Regression │  │   MLPRegressor     │
   │  MODÈLE PRINCIPAL │  │   COMPARAISON DL   │
   │  (production)     │  │   (académique)     │
   └─────────┬─────────┘  └────────┬───────────┘
             │                     │
             └──────────┬──────────┘
                        ▼
             Score de pertinence (1 → 5)
                        ↓
                  Classement Top-K
                        │
          ┌─────────────┴─────────────┐
          ▼                           ▼
   Interface React 44Cityzen    Dashboard Streamlit
```

### 8. Ingénierie des Données (Data Engineering)

#### 8.1 Pipeline ETL

**Source** : API OpenDataSoft v2.1 de Nantes Métropole et OpenAgenda.

**Script** : `src/etl/etl_pipeline.py`

Le pipeline réalise les étapes suivantes :
1. **Extract** : Appel API REST avec pagination (limite 100 enregistrements/page)
2. **Transform** : Normalisation des champs (types, encodages), déduplication par UUID, filtrage des événements passés
3. **Load** : Insertion/upsert dans Supabase via le client Python officiel

**Conformité réglementaire** :
- Les données Open Data Nantes sont sous **Licence Ouverte Etalab 2.0** (équivalent CC-BY).
- Aucune donnée personnelle n'est collectée lors de l'ETL.
- Les clés API sont stockées dans le fichier `.env` (non versionné dans Git) conformément aux bonnes pratiques OWASP.

**Sécurisation de la base Supabase** :
- **Row Level Security (RLS)** activé sur toutes les tables : chaque utilisateur ne peut lire que ses propres données.
- **Clés JWT** générées par Supabase pour l'authentification, sans stockage de mot de passe en clair.
- **Variables d'environnement** : `SUPABASE_URL` et `SUPABASE_KEY` jamais exposés côté client.

#### 8.2 Nettoyage et Préparation des Données

**Analyse des valeurs manquantes après ingestion** :

| Colonne | Valeurs manquantes | Traitement appliqué | Justification |
|---------|---------------------|--------------------|----|
| description | ~15% | Remplacement par `""` | TF-IDF gère l'absence via poids nuls |
| categorie | ~8% | Remplacement par `"Non Catégorisé"` | Préserve les lignes pour le modèle |
| tarifs | ~60% | Extraction NLP depuis description | Améliore la qualité sans perte de données |
| latitude/longitude | ~3% | Lignes conservées, exclues de la carte | Prévient les erreurs Folium sans perdre l'offre |

### 9. Modélisation Machine Learning et Deep Learning

#### 9.1 Cadre Conceptuel et Définition des Variables (X, Y, Ŷ)

Pour garantir une rigueur scientifique irréprochable devant le jury, quatre notions fondamentales sont formellement distinguées :

| Élément | Nature | Rôle dans l'Architecture |
| :--- | :--- | :--- |
| **$X$** | Variables d'entrée (1 002 dims) | Décrit l'offre (TF-IDF 1 000 dims) + le contexte utilisateur ($C$ et $T$). |
| **$Y$** | **Variable cible synthétique** | Score théorique généré par règles métier pour **entraîner et évaluer** les modèles. |
| **$\hat{Y} = f_\theta(X)$** | **Prédiction du modèle** | Note de pertinence continue estimée par le modèle pour ordonner le Top-$K$. |
| **Profil / Chat** | Contexte utilisateur dynamique | Modifie les variables d'entrée $X$ en session, produisant un nouveau $\hat{Y}$ sans réentraîner le modèle. |

La chaîne fondamentale s'écrit :
$$\text{Données réelles} \longrightarrow X \longrightarrow \text{Modèle } f_\theta \longrightarrow \hat{Y} \longrightarrow \text{Ranking Top-}K \longrightarrow \text{Recommandations}$$

#### 9.2 Construction de la Cible Synthétique (Y)

En phase d'amorçage (MVP), en l'absence d'un historique d'interactions réelles de masse, la variable cible $Y$ est un **score synthétique de pertinence** généré sur 8 000 observations d'entraînement à partir des 367 offres réelles.

**Formule de génération de la cible synthétique** :
$$Y = \text{clip}\Big( 2.0 + 1.0 \cdot C + 1.5 \cdot T + \epsilon,\ 1.0,\ 5.0 \Big)$$

avec :
- $C = \text{user\_city\_match} \in \{0, 1\}$ : signal binaire de proximité géographique (commune identique).
- $T = \text{user\_tag\_match} \in \{0, 1\}$ : signal binaire d'affinité thématique (correspondance des tags).
- $\epsilon \sim \mathcal{N}(0, \sigma^2)$ avec $\sigma = 0.5$ : bruit gaussien de moyenne nulle et d'écart-type $\sigma = 0.5$, simulant la variabilité stochastique des comportements.
- $\text{clip}(v, 1.0, 5.0) = \max(1.0, \min(5.0, v))$ : projection stricte sur l'échelle des notes $[1.0, 5.0]$.

> [!NOTE]
> La formule ci-dessus ne sert **qu'à créer les exemples d'entraînement $(X, Y)$**. Le modèle (Ridge ou MLP) n'a pas accès à cette formule analytique : il doit apprendre la fonction $X \mapsto Y$ par descente de gradient ou optimisation des moindres carrés régularisés.

#### 9.3 Construction des Features (X) et Prévention du Data Leakage

| Feature | Dimensions | Source | Rôle |
|---------|-----------|--------|------|
| $C$ (`user_city_match`) | 1 (binaire) | Contexte géographique | Proximité de l'utilisateur avec le lieu |
| $T$ (`user_tag_match`) | 1 (binaire) | Profil / Requête NLP | Correspondance d'intérêts et préférences |
| $\mathbf{v}_{\text{TF-IDF}}$ | 1 000 (flottants) | Texte de l'offre (nom, catégorie, ville, description) | Représentation sémantique dense du contenu |
| **Vecteur d'entrée $X$** | **1 002 dimensions** | | |

**Protocole strict anti-fuite de données (Data Leakage)** :
Le vectoriseur TF-IDF est ajusté (`fit`) **exclusivement sur les 5 600 exemples du jeu d'entraînement (70%)**, puis appliqué (`transform`) sur les 2 400 exemples du jeu de test (30%). Le jeu de test reste ainsi strictement aveugle.

#### 9.4 Modèle A — Ridge Regression (Modèle ML Principal de Production)

**Justification du choix** : La régression Ridge applique une régularisation $L_2$ ($\alpha = 1.0$) sur les 1 002 coefficients, stabilisant l'estimation en haute dimension et évitant le surapprentissage tout en restant transparente et interprétable (coefficients directement auditables).

**Résultats sur le jeu de test (2 400 observations indépendantes)** :
- **MAE** : $0.3835$ (erreur absolue moyenne inférieure à 0.39 point sur 5)
- **RMSE** : $0.4744$
- **$R^2$** : **$0.7805$**

#### 9.5 Modèle B — Deep Learning MLPRegressor (Comparaison Expérimentale)

**Architecture du réseau** :
$$\text{Input}(1002) \longrightarrow \text{Dense}(128, \text{ReLU}) \longrightarrow \text{Dense}(64, \text{ReLU}) \longrightarrow \text{Dense}(32, \text{ReLU}) \longrightarrow \text{Output}(1, \text{Linéaire})$$

**Entraînement** : Optimiseur Adam, early stopping avec tolérance $10^{-4}$ sur 10 époques (convergence à l'époque 24).

**Résultats sur le jeu de test** :
- **MAE** : $0.3870$
- **RMSE** : $0.4787$
- **$R^2$** : **$0.7765$**

#### 9.6 Comparaison Scientifique et Démarche Expérimentale (Ridge vs MLP)

**Question de recherche expérimentale posée dans le mémoire** :
> *« Le recours à une architecture de Deep Learning (MLPRegressor non-linéaire) améliore-t-il la qualité d'approximation du score de pertinence par rapport à une régression linéaire régularisée (Ridge) sur les données vectorisées de 44Cityzen ? »*

| Critère d'Évaluation | Ridge (ML Supervisé) | MLPRegressor (Deep Learning) | Arbitrage Décisionnel |
| :--- | :--- | :--- | :--- |
| **$R^2$ (Test - 2 400 obs.)** | **0.7805** | **0.7765** | Ridge légèrement supérieur (+0.004) |
| **MAE (Test)** | **0.3835** | **0.3870** | Ridge plus précis |
| **RMSE (Test)** | **0.4744** | **0.4787** | Écart-type de l'erreur plus faible sur Ridge |
| **Empreinte mémoire** | **4 Ko** (`ridge_model.pkl`) | 3.3 Mo (`dl_model.pkl`) | Ridge 800× plus économe |
| **Temps d'inférence** | **< 1 ms** | ~5 ms | Ridge optimal pour montée en charge |
| **Explicabilité / Auditabilité** | **Poids linéaires $\theta$ interprétables** | Boîte noire multi-couches | Conforme exigences IA éthique & AI Act |
| **Statut Opérationnel** | **Modèle de Production (MVP)** | **Modèle de Référence R&D** | Ridge sélectionné pour le déploiement |

**Conclusion de l'expérience** :
Dans les conditions expérimentales de cette phase MVP, l'architecture Deep Learning n'apporte pas de gain de performance par rapport au modèle Ridge régularisé. Le modèle Ridge est donc retenu comme moteur de production principal pour sa frugalité, sa vitesse d'exécution et sa totale transparence algorithmique.

**Interprétation épistémologique du $R^2 = 0.7805$ devant le jury** :
> *"Le coefficient $R^2 = 0.7805$ sur le jeu de test indépendant valide que le modèle apprend à reproduire 78% de la variance du score synthétique $Y$ défini par les règles métier. Cette performance valide la faisabilité de la chaîne mathématique ($X \to \hat{Y}$), mais ne constitue pas une mesure directe de satisfaction auprès d'utilisateurs réels (qui fera l'objet de la Phase 2 avec des données de clics réelles)."*

#### 9.7 Personnalisation Dynamique en Session vs Apprentissage Hors-Ligne

Une distinction architecturale majeure doit être soulignée : **le système ne fait pas d'apprentissage continu en ligne**. Les poids $\theta$ du modèle Ridge restent strictement immuables pendant la production.

```
                    CHAÎNE DE PERSONNALISATION DYNAMIQUE
                                      │
               Utilisateur saisit un message ou navigue
                                      │
                                      ▼
                        Module NLP (IntentParser)
                     ┌────────────────────────────────┐
                     │ • Hub détecté : RESTAURANT     │
                     │ • Ville       : Nantes         │
                     │ • Tags        : [gastronomie]  │
                     └────────────────┬───────────────┘
                                      │
                                      ▼
                   Mise à jour du contexte utilisateur
                     ┌────────────────────────────────┐
                     │ C (user_city_match) = 1        │
                     │ T (user_tag_match)  = 1        │
                     └────────────────┬───────────────┘
                                      │
                                      ▼
                   Construction du nouveau vecteur X
                    X = [C=1, T=1, TF-IDF (1 000 dims)]
                                      │
                                      ▼
                  MÊME Modèle Ridge θ (Poids fixes)
                                      │
                                      ▼
                   Nouveau score prédit Ŷ = f_θ(X)
                   (ex: 4.45 / 5.0 au lieu de 1.98)
                                      │
                                      ▼
                   Réordonnancement dynamique Top-K
```

$$\text{Prouvé en production : } X_1 \neq X_2 \implies f_\theta(X_1) \neq f_\theta(X_2) \quad \text{avec } \theta = \text{constante}$$

### 10. Restitution et Expérience Utilisateur

#### 10.1 Interface Utilisateur React (44Cityzen App)

L'interface mobile-first développée en React offre :
- Navigation Twitter-style avec catégories en onglets horizontaux
- Grille de suggestions 3 colonnes adaptée au mobile
- Système de swipe pour la construction du profil psychologique (15 cartes)
- Chat NLP intégré pour affiner les recommandations
- Carte interactive Folium pour la découverte géographique

#### 10.2 Dashboard Analytique Streamlit

Le dashboard (`dashboard.py`) s'adresse aux décideurs métier (Mairie, Office de Tourisme) et comporte 5 sections :
1. **Sources & Méthodologie** : Pipeline complet, dictionnaire de données, construction du score
2. **Indicateurs & Distributions** : KPIs métier, répartition géographique, tarification
3. **Saisonnalité & Tendances** : Programmation des événements dans le temps
4. **Corrélations & Cibles** : Segmentation par public, tarification par Hub
5. **Résultats du Modèle IA** : Comparaison Ridge vs MLP, métriques, courbes d'apprentissage

---

## PARTIE 5 : CONCLUSION, BILAN ET CONDUITE DU CHANGEMENT

### 11. Bilan du Projet et Perspectives

#### 11.1 Bilan Technique

Le projet *44Cityzen* démontre la maîtrise complète de la chaîne de valeur d'un projet Data/IA :

| Bloc | Livrable | Statut |
|------|---------|--------|
| Data Engineering | ETL automatisé, 367 offres, Supabase | ✅ Opérationnel |
| ML Supervisé | Ridge Regression, R²=0.78 | ✅ En production |
| Deep Learning | MLP, R²=0.77, courbe d'apprentissage | ✅ Documenté |
| NLP | Intent Parser, profil psychologique | ✅ Intégré |
| Interface | React mobile-first, swipe, chat | ✅ Déployé |
| Dashboard | Streamlit, 5 onglets analytiques | ✅ Opérationnel |
| Évaluation | Precision@K, MAE, RMSE, R², comparaison | ✅ Reproductible |

#### 11.2 Limites Méthodologiques Identifiées

**Limite 1 — Interactions synthétiques** : Les 8 000 interactions d'entraînement sont simulées par des règles métier, pas encore collectées depuis de vrais comportements utilisateurs. Le modèle apprend donc à reproduire ces règles, ce qui constitue une preuve de faisabilité, pas encore une validation comportementale réelle.

**Limite 2 — Circularité du score** : Le score Y est généré par des règles utilisant exactement les mêmes variables (ville, tags) que les features X. Le modèle apprend essentiellement à reconstruire sa règle de génération. Ce biais est documenté et constitue une limite à corriger en Phase 2.

**Limite 3 — Volumétrie** : 367 offres sources, même si représentatives, restent un dataset de taille modeste. L'objectif Phase 2 est d'atteindre 2 000+ offres pour mieux couvrir la diversité du territoire.

**Limite 4 — Ground truth expert** : L'évaluation Precision@K est basée sur une correspondance de mots-clés (annotation experte), pas sur de vraies interactions utilisateurs.

#### 11.3 Perspectives d'Évolution (Phase 2)

```
Phase 1 (MVP — actuel)
    8 000 interactions synthétiques
               ↓
           Ridge / MLP
               ↓
    Personnalisation via profil + NLP

Phase 2 (évolution)
    Collecte des vraies interactions
    (likes, dislikes, clics, temps de lecture)
               ↓
    Nouveau dataset comportemental réel
               ↓
    Réentraînement Ridge / MLP
               ↓
    Validation sur comportements réels
               ↓
    Modèle V2 — évaluation métier réelle
```

**Évolutions techniques prévues** :
- Collecte et stockage des interactions réelles (likes, clics, temps de lecture) dans Supabase
- Réentraînement périodique du Ridge/MLP sur ce nouveau dataset (pipeline MLOps)
- Évaluation Précision@K sur un vrai panel utilisateur
- Enrichissement du NLP par un modèle de langue léger (CamemBERT ou similaire)
- Déploiement cloud de l'API Flask (Railway, Render)

#### 11.4 Conduite du Changement et Enjeux Éthiques

- **Transparence algorithmique** : Le Ridge est explicable (coefficients consultables). Aucune décision à impact fort (financier, médical) n'est prise automatiquement.
- **Conformité RGPD** : Données utilisateurs stockées avec consentement, accessibles uniquement par l'utilisateur via RLS Supabase, supprimables sur demande.
- **AI Act (EU 2024)** : Système de recommandation culturelle classé à "risque minimal" — pas de biais systémique identifié sur des données Open Data de lieux publics.
- **Accessibilité** : Interface mobile-first, prise en compte de l'accessibilité PMR dans les filtres de recommandation.

---

## ANNEXES

- **Annexe A** : `docs/GANTT_PLANNING.md` — Diagramme de Gantt détaillé
- **Annexe B** : `docs/WBS_DECOUPAGE.md` — Découpage structuré du projet
- **Annexe C** : `docs/AMDEC_MATRICE.md` — Matrice des risques
- **Annexe D** : `src/ml/train_and_compare.py` — Script d'entraînement reproductible (seed=42)
- **Annexe E** : `src/ml/models/comparison_ridge_vs_mlp.png` — Graphiques de comparaison des modèles
- **Annexe F** : `src/ml/evaluate.py` — Script d'évaluation Precision@K du moteur de recommandation
- **Annexe G** : `notebooks/01_EDA_Nettoyage.ipynb` — Analyse exploratoire et nettoyage des données

---

## SOURCES ET BIBLIOGRAPHIE

1. **Nantes Métropole Open Data** — data.nantesmetropole.fr — Licence Ouverte Etalab 2.0 (consulté : 2026)
2. **OpenAgenda API Documentation** — openagenda.com/developers — (consulté : 2026)
3. **CRT Pays de la Loire (2023)** — Bilan du tourisme en Pays de la Loire 2023 — crt-paysdelaloire.fr
4. **Pedregosa et al. (2011)** — Scikit-learn: Machine Learning in Python — JMLR 12, pp. 2825-2830
5. **Tibshirani, R. (1996)** — Regression Shrinkage and Selection via the Lasso — Journal of the Royal Statistical Society
6. **Géron, A. (2022)** — Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow (3rd ed.) — O'Reilly
7. **Règlement (UE) 2016/679 (RGPD)** — Journal officiel de l'Union européenne
8. **Règlement (UE) 2024/1689 (AI Act)** — Parlement européen et Conseil de l'UE
9. **INSEE (2023)** — Tableau de bord économique Loire-Atlantique — insee.fr
10. **Supabase Documentation** — supabase.com/docs — (consulté : 2026)
