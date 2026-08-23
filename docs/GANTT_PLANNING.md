# Diagramme de Gantt & Planning Opérationnel - Projet 44Cityzen

Le planning temporel du projet **44Cityzen** a été découpé selon les principes de la méthode **Agile Scrum**, réparti sur **4 Sprints opérationnels** d'une durée globale de 8 semaines.

---

## 📅 Diagramme de Gantt (Vue Chronologique)

```mermaid
gantt
    title Planning de Développement & Management - Projet 44Cityzen (M1)
    dateFormat  YYYY-MM-DD
    axisFormat  %W

    section Phase 0 : Initialisation
    Cadrage, GitHub, .env & Supabase Cloud :done, p0, 2026-06-01, 2026-06-07

    section Sprint 1 : Data Engineering
    Audit API Open Data & Schema SQL       :done, s1_1, 2026-06-08, 2026-06-14
    Pipeline ETL (Extract, Transform, Load):done, s1_2, 2026-06-15, 2026-06-21

    section Sprint 2 : Machine Learning
    Algorithme TF-IDF & Similarité Cosinus :done, s2_1, 2026-06-22, 2026-06-28
    Évaluation Métriques (Precision/Recall):done, s2_2, 2026-06-29, 2026-07-05

    section Sprint 3 : UI & Cartographie
    Design System Streamlit & Dark Theme   :done, s3_1, 2026-07-06, 2026-07-12
    Carte Interactive Folium & Dashboard   :done, s3_2, 2026-07-13, 2026-07-19

    section Sprint 4 : NLP & Industrialisation
    Intent Parsing & Recherche Langage Nat. :done, s4_1, 2026-07-20, 2026-07-26
    Déploiement Cloud & Optimisations      :done, s4_2, 2026-07-27, 2026-08-02

    section Rédaction Mémoire & Soutenance
    Rédaction des 12 Chapitres             :active, m1, 2026-08-03, 2026-08-20
    Préparation Soutenance & Diaporama      :crit, m2, 2026-08-21, 2026-08-31
```

---

## Synthèse des Jalons (Milestones)

- **Jalon 1 (Semaine 3)** : Base de données Supabase remplie automatiquement avec 50+ événements via ETL (`etl_pipeline.py`).
- **Jalon 2 (Semaine 5)** : Algorithme de Recommandation validé empiriquement avec une **Precision@5 de 0.55** (`evaluate.py`).
- **Jalon 3 (Semaine 7)** : Interface Web Streamlit et Carte Folium 100% fonctionnelles en local (`app.py`).
- **Jalon 4 (Semaine 8)** : Moteur NLP d'extraction d'intentions opérationnel.
- **Jalon 5 (Semaine 12)** : Mémoire de Master 1 finalisé et prêt à être remis au jury de la Nexa Digital School (RNCP 37137).
