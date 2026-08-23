# MÉMOIRE DE MASTÈRE 1 - CHEF DE PROJET DATA & IA (RNCP 37137)

**Établissement** : Nexa Digital School  
**Titre du Projet** : 44Cityzen - Plateforme Intelligente de Recommandation de Sorties et Événements en Loire-Atlantique (44)  
**Auteur** : [Prénom NOM]  
**Promoteur** : [Nom du tuteur]  
**Année Académique** : 2025 - 2026  
**Date de soutenance** : Septembre 2026  

---

## PRÉLIMINAIRES

### Résumé / Abstract

**Résumé** : Le projet *44Cityzen* répond aux enjeux de centralisation, de valorisation et de personnalisation des sorties culturelles, touristiques et événementielles dans le département de la Loire-Atlantique (44). La problématique centrale est la suivante : comment valoriser l'offre événementielle locale de manière personnalisée en s'appuyant exclusivement sur l'Open Data et l'Intelligence Artificielle ?

Pour y répondre, *44Cityzen* déploie une chaîne de valeur Data complète : un pipeline ETL automatisé (ingestion Open Data Nantes Métropole → Supabase PostgreSQL), un moteur de recommandation supervisé (Ridge Regression comme modèle de référence, complété par un réseau de neurones MLP à des fins de comparaison académique), un module de Traitement du Langage Naturel (NLP) pour l'interprétation des intentions utilisateur via un chat, et un tableau de bord analytique Streamlit pour la restitution décisionnelle.

L'évaluation expérimentale sur un jeu d'entraînement de 5 600 interactions (70% du dataset de 8 000 observations) révèle un R² de **0.78** pour le Ridge et de **0.78** pour le MLP, sur un jeu de test indépendant de 2 400 observations. Le Ridge est retenu en production pour sa légèreté et son explicabilité. Le réentraînement sur de vraies interactions utilisateurs constitue la perspective principale de la Phase 2.

**Abstract**: The *44Cityzen* project addresses the challenges of centralizing, enhancing, and personalizing cultural, tourist, and event offerings in the Loire-Atlantique region (France). Leveraging a complete data pipeline (ETL from Open Data Nantes Métropole to Supabase), a supervised Machine Learning engine (Ridge Regression as the primary model, MLP for Deep Learning comparison), an NLP intent parser integrated into a chatbot, and an analytical Streamlit dashboard, *44Cityzen* delivers personalized recommendations powered entirely by open public data. Ridge achieves R²=0.78 on a 30% independent test set. Model retraining on real user interactions is planned for Phase 2.

---

## TABLE DES MATIÈRES (Voir docs/TABLE_DES_MATIERES.md)

---

## PARTIE 1 : CONTEXTE ORGANISATIONNEL ET ÉCOSYSTÈME DU PROJET

### 1. Présentation de l'Entreprise et Stratégie

#### 1.1 Storytelling, Histoire et Genèse du Projet 44Cityzen

Le territoire de la Loire-Atlantique bénéficie d'une richesse événementielle remarquable : plus de 300 événements culturels, 60 musées et sites patrimoniaux, une offre hôtelière dense et un agenda sportif intense gravitent autour de Nantes Métropole. Cependant, l'information touristique et culturelle est souvent morcelée entre de multiples canaux numériques (sites institutionnels, agendas papier, applications propriétaires), ce qui nuit à la visibilité des acteurs locaux et à la qualité de l'expérience utilisateur.

*44Cityzen* est né de cette observation : il n'existait pas, à l'échelle du département, de plateforme unifiée, intelligente et personnalisée permettant à chaque citoyen de découvrir les offres de son territoire selon ses propres préférences et disponibilités. Le projet s'est positionné comme un **service public augmenté par l'IA**, exploitant exclusivement des données ouvertes (Open Data) pour rester accessible et sans biais commercial.

#### 1.2 Valeurs, Vision et Mission Stratégique

- **Vision** : Rendre la culture et les sorties locales accessibles à chaque citoyen grâce à une IA explicable et éthique.
- **Mission** : Collecter, qualifier et recommander automatiquement les événements du 44 selon le profil et les envies de l'utilisateur, en garantissant la transparence algorithmique.
- **Valeurs** : Transparence (algorithme explicable Ridge), Accessibilité (données gratuites, app mobile-first), Inclusivité (respect des contraintes PMR, familiales, budgétaires).

#### 1.3 Analyse de Marché et Étude Concurrentielle

Le marché des plateformes de recommandation culturelle est dominé par des acteurs généralistes :

**Concurrent 1 — TripAdvisor**
- Points positifs : Couverture mondiale, avis utilisateurs riches, notoriété forte.
- Points négatifs : Modèle payant pour les établissements (biais commercial), aucune personnalisation par IA locale, pas d'exploitation des Open Data institutionnels.
- **Avantage 44Cityzen** : Données certifiées Open Data publiques, sans biais publicitaire.

**Concurrent 2 — Sortir à Nantes (agenda officiel)**
- Points positifs : Données officielles, exhaustivité locale.
- Points négatifs : Interface statique, pas de personnalisation, pas de moteur de recommandation IA, pas d'API exploitable par des tiers.
- **Avantage 44Cityzen** : Personnalisation par profil utilisateur, chat NLP, moteur supervisé.

**Concurrent 3 — Fever / Shotgun (événementiel payant)**
- Points positifs : Expérience UX moderne, billetterie intégrée.
- Points négatifs : Exclusivement payant, couverture limitée aux événements commerciaux, aucune valorisation du patrimoine local.
- **Avantage 44Cityzen** : Couvre l'ensemble du spectre (gratuit, payant, culturel, sportif, familial).

**Conclusion concurrentielle** : 44Cityzen occupe un positionnement différencié en combinant la certification des données publiques, la personnalisation par IA supervisée, et une interface citoyenne gratuite.

#### 1.4 Analyses Stratégiques du Marché

##### 1.4.1 Analyse PESTEL

| Dimension | Analyse |
|-----------|---------|
| **Politique** | Soutien actif des collectivités aux initiatives Open Data et à la transparence publique. La loi République Numérique (2016) impose l'ouverture des données des collectivités territoriales. |
| **Économique** | Valorisation de l'économie locale et du tourisme de proximité. Le tourisme représente 1,4 Md€/an en Loire-Atlantique (CRT Pays de la Loire, 2023). |
| **Sociétal** | Recherche croissante d'activités en famille ou entre amis, transition vers un tourisme durable et de proximité. Montée des attentes en matière de personnalisation numérique. |
| **Technologique** | Démocratisation du Machine Learning (scikit-learn), du NLP et des architectures Serverless (Supabase). Accessibilité des outils IA sans coût d'infrastructure prohibitif. |
| **Écologique** | Promotion de la mobilité douce et de la proximité géographique. Le filtrage par ville réduit les déplacements inutiles. |
| **Légal** | Conformité stricte avec le RGPD (données personnelles chiffrées, consentement explicite via Supabase RLS) et l'AI Act européen (algorithme explicable, pas de décision automatisée à impact fort). |

##### 1.4.2 Matrice SWOT

| | Forces (S) | Faiblesses (W) |
|---|---|---|
| **Internes** | Architecture agile, données Open Data gratuites et certifiées, algorithme Ridge explicable, stack 100% Python/Open Source | Interactions d'entraînement synthétiques (pas encore d'historique réel), équipe projet mono-développeur |
| **Externes** | **Opportunités (O)** | **Menaces (T)** |
| | Partenariats potentiels avec Nantes Métropole et Loire-Atlantique Développement, demande croissante de personnalisation | Modifications des schémas d'API Open Data (anticipées par le plan AMDEC), entrée de grands acteurs généralistes sur le segment local |

---

### 2. Gouvernance et Cartographie des Acteurs

#### 2.1 Identification des Acteurs du Projet

| Acteur | Rôle | Responsabilité |
|--------|------|----------------|
| **Maître d'Ouvrage (MOA)** | Représentant des usagers, des citoyens et des acteurs du tourisme du 44 | Validation fonctionnelle, expression des besoins |
| **Maître d'Œuvre (MOE / Lead Data)** | Équipe technique (Data Engineering, ML, Front-End) | Architecture, développement, déploiement |
| **Nantes Métropole** | Fournisseur de données Open Data | Maintien des APIs et des jeux de données |
| **Supabase** | Hébergeur Cloud de la base de données PostgreSQL | Infrastructure, sécurité, RLS |

#### 2.2 Posture du Chef de Projet Data & IA

Positionnement avec la **double casquette Product Owner & Lead Data** :
- **En tant que PO** : Définition de la backlog, arbitrage entre valeur métier et faisabilité technique, communication avec les parties prenantes.
- **En tant que Lead Data** : Architecture du pipeline ETL, choix et entraînement des modèles ML/DL, définition du protocole d'évaluation.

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

#### 9.6 Comparaison et Interprétation Épistémologique du $R^2$

| Critère | Ridge (ML Supervisé) | MLPRegressor (Deep Learning) | Arbitrage Projet |
| :--- | :--- | :--- | :--- |
| **$R^2$ (Test)** | **0.7805** | **0.7765** | Ridge légèrement supérieur |
| **MAE (Test)** | **0.3835** | **0.3870** | Ridge plus précis |
| **Taille modèle** | **4 Ko** | 3.3 Mo | Ridge 800× plus compact |
| **Temps d'inférence** | **< 1 ms** | ~5 ms | Ridge optimal pour serveur web |
| **Explicabilité** | **Poids linéaires interprétables** | Boîte noire non-linéaire | Ridge conforme AI Act (explicabilité) |
| **Statut** | **Modèle de Production (MVP)** | **Modèle Expérimental (R&D)** | Ridge retenu en production |

**Interprétation méthodologique du $R^2 \approx 0.78$ devant le jury** :
> *"Le coefficient de détermination $R^2 = 0.7805$ obtenu sur le jeu de test indépendant indique que le modèle parvient à capturer 78% de la variabilité du score synthétique $Y$ généré par les règles métier. Cette performance valide la faisabilité et la cohérence de la chaîne de modélisation mathématique ($X \to \hat{Y}$). Toutefois, elle ne peut être assimilée à une mesure de satisfaction ou de pertinence auprès d'utilisateurs réels, ce qui constitue la perspective centrale de la Phase 2 (remplacement de $Y$ synthétique par les interactions réelles collectées)."*

#### 9.7 Module NLP — Analyseur d'Intentions

**Script** : `src/nlp/intent_parser.py`

Le module NLP transforme les requêtes en langage naturel en signaux exploitables par le moteur de recommandation, sans nécessiter un LLM externe.

**Pipeline d'extraction** :
```
Requête utilisateur : "Je veux quelque chose de calme à Nantes ce week-end, plutôt culturel."
                                    ↓
                          Tokenisation + Lowercase
                                    ↓
                     Correspondance dictionnaire de mots-clés
                     (hubs, sous-catégories, villes, moments)
                                    ↓
                    {ville: "Nantes", hub: "Culture", moment: "week-end"}
                                    ↓
                         Features enrichies → Ridge
```

**Dictionnaires de correspondance** (extraits) :
- Hubs : `{"restaurant", "resto", "manger"} → RESTAURANT`
- Villes : `{"nantes", "rezé", "saint-herblain"} → FILTER_VILLE`
- Ambiances : `{"calme", "tranquille"} → tag:détente`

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
