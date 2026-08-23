# Work Breakdown Structure (WBS) - Projet 44Cityzen

Le **WBS** (Structure de Découpage du Projet) divise l'ensemble du projet **44Cityzen** en livrables maîtrisables et mesurables, structurés selon la méthodologie Agile Scrum (Sprints).

---

```mermaid
graph TD
    WBS["44Cityzen : Recommandation Sorties & IA 44"]
    
    WBS --> P0["0. Cadrage & Architecture (Bootstrapping)"]
    P0 --> P0_1["0.1 Dépôt Git & Securité (.env, .gitignore)"]
    P0 --> P0_2["0.2 Environnement Python & Dependances"]
    P0 --> P0_3["0.3 Configuration BDD Supabase Cloud (schema.sql)"]
    
    WBS --> S1["1. Sprint 1 - Data Engineering (ETL)"]
    S1 --> S1_1["1.1 Ingestion Open Data Nantes v2.1 API"]
    S1 --> S1_2["1.2 Nettoyage, Normalisation & Data Quality (Pandas)"]
    S1 --> S1_3["1.3 Pipelines de Chargement Supabase Cloud"]
    
    WBS --> S2["2. Sprint 2 - Machine Learning (Moteur IA)"]
    S2 --> S2_1["2.1 Vectorisation Textuelle TF-IDF & Stopwords"]
    S2 --> S2_2["2.2 Calcul de Similarité Cosinus"]
    S2 --> S2_3["2.3 Évaluation des Métriques (Precision, Recall, F1)"]
    
    WBS --> S3["3. Sprint 3 - UI & Cartographie (Streamlit)"]
    S3 --> S3_1["3.1 Design System Glassmorphism Dark Mode"]
    S3 --> S3_2["3.2 Carte Interactive Folium & Pins Géolocalisés"]
    S3 --> S3_3["3.3 Dashboard Analytics (EDA & Métriques)"]
    
    WBS --> S4["4. Sprint 4 - NLP & Industrialisation"]
    S4 --> S4_1["4.1 Intent Parser en Langage Naturel"]
    S4 --> S4_2["4.2 Intégration Recherche Multi-critères"]
    S4 --> S4_3["4.3 Déploiement Cloud (Streamlit Community / Render)"]
    
    WBS --> M1["5. Management & Rédaction Mémoire M1"]
    M1 --> M1_1["5.1 Définition PESTEL & SWOT"]
    M1 --> M1_2["5.2 Matrice AMDEC & Gestion des Risques"]
    M1 --> M1_3["5.3 Planning Gantt & Pilotage MOA/MOE"]
    M1 --> M1_4["5.4 Rédaction du Mémoire RNCP 37137"]
```

---

## Tableau Opérationnel des Tâches & Responsabilités

| Code WBS | Libellé de la Tâche | Responsable | Livrable Attendu | Statut |
|---|---|---|---|---|
| **0.1** | Initialisation Git & Sécurité | Lead Data / CP | Dépôt GitHub privé + `.gitignore` + `.env` | ✅ Terminé |
| **0.3** | Base Supabase & Schéma SQL | Lead Data / CP | Table `evenements` avec RLS configuré | ✅ Terminé |
| **1.1** | Connecteur API Open Data Nantes v2 | Data Engineer | Script Python `fetch_data` | ✅ Terminé |
| **1.2** | Pipeline ETL & Data Quality | Data Engineer | Script `etl_pipeline.py` (50 événements insérés) | ✅ Terminé |
| **2.1** | Modèle TF-IDF & Similarité | ML Engineer | Script `recommender.py` | ✅ Terminé |
| **2.3** | Évaluation empirique (Precision/Recall) | ML Engineer | Script `evaluate.py` (Precision@5 = 0.55) | ✅ Terminé |
| **3.1** | Interface Streamlit Glassmorphism | Front-End Dev | `app.py` responsive & Dark Mode | ✅ Terminé |
| **3.2** | Carte Interactive Folium GIS | GIS/Front Dev | Carte interactive des sorties du 44 | ✅ Terminé |
| **4.1** | Moteur NLP (Intent Parser) | NLP Engineer | `intent_parser.py` | ✅ Terminé |
| **5.4** | Rédaction du Manuscrit Mémoire M1 | Chef de Projet | Document Word/Google Docs complet | 🔄 En cours |
