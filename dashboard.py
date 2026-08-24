import streamlit as st
import pandas as pd
import json
import os
import altair as alt
from PIL import Image

st.set_page_config(page_title="44Cityzen - Analytics", page_icon="📊", layout="wide")

# --- CUSTOM CSS FOR "HYPER RECENT" DESIGN ---
st.markdown("""
<style>
    /* Global Background and Fonts */
    .stApp {
        background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%) !important;
        font-family: 'Inter', sans-serif;
    }
    
    /* Force text color for main app (prevents white-on-white in Dark Mode) */
    .stApp p, .stApp span, .stApp label, .stApp li, .stApp div.markdown-text-container {
        color: #2D3748 !important;
    }
    
    /* Headers */
    h1, h2, h3, h4 {
        color: #002B18 !important; /* Dark Green */
        font-weight: 800 !important;
        letter-spacing: -0.5px;
    }
    
    /* Metrics Cards */
    div[data-testid="stMetricValue"] {
        font-size: 2.2rem !important;
        font-weight: 800 !important;
        color: #008A3B !important; /* Nantes Green */
    }
    div[data-testid="stMetricLabel"] {
        font-size: 1rem !important;
        font-weight: 600 !important;
        color: #4A5568 !important;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    div[data-testid="metric-container"] {
        background: rgba(255, 255, 255, 0.8) !important;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.5);
        padding: 20px;
        border-radius: 20px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.05);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    div[data-testid="metric-container"]:hover {
        transform: translateY(-5px);
        box-shadow: 0 15px 35px rgba(0,0,0,0.1);
    }

    /* Info Alerts (Interpretations) */
    div.stAlert {
        background: rgba(255, 209, 0, 0.15) !important; /* Nantes Yellow soft */
        border: 1px solid #FFD100 !important;
        border-radius: 12px !important;
        box-shadow: 0 4px 6px rgba(0,0,0,0.02);
    }
    div.stAlert p, div.stAlert span {
        color: #1A202C !important;
    }
    
    /* Sidebar */
    section[data-testid="stSidebar"] {
        background: #002B18 !important;
    }
    section[data-testid="stSidebar"] p, 
    section[data-testid="stSidebar"] span, 
    section[data-testid="stSidebar"] label,
    section[data-testid="stSidebar"] strong {
        color: #ffffff !important;
    }
    
    /* Radio Buttons in Sidebar */
    .stRadio > label {
        font-weight: 700 !important;
        margin-bottom: 15px;
    }
    .stRadio div[role="radiogroup"] > label {
        background: rgba(255,255,255,0.05);
        padding: 10px 15px;
        border-radius: 8px;
        margin-bottom: 5px;
        transition: all 0.2s;
    }
    .stRadio div[role="radiogroup"] > label:hover {
        background: rgba(255,255,255,0.1);
    }
</style>
""", unsafe_allow_html=True)

st.title("📊 44Cityzen - Dashboard Analytique Métier")
st.markdown("Ce tableau de bord interactif s'adresse aux décideurs locaux (Mairie, Office de Tourisme). Il permet d'analyser l'écosystème touristique nantais selon plusieurs axes stratégiques : Tarification, Cible (Jeune/Adulte), Saisonnalité et de mesurer l'efficacité de l'IA.")

@st.cache_data
def load_data():
    base_dir = os.path.dirname(__file__)
    dataset_path = os.path.join(base_dir, 'src', 'ml', 'offres_dataset.csv')
    if os.path.exists(dataset_path):
        df = pd.read_csv(dataset_path)
        
        # 1. Feature Engineering: Tarification (Gratuit vs Payant)
        def parse_tarif(row):
            t = str(row.get('tarifs', ''))
            d = str(row.get('description', ''))
            combined = (t + " " + d).lower()
            
            if "gratuit" in combined or "entrée libre" in combined or "prix libre" in combined or "entree libre" in combined:
                return "Gratuit"
            elif "€" in combined or "euros" in combined or "tarif" in combined or "billetterie" in combined:
                return "Payant"
            return "Non renseigné"
            
        df['is_free'] = df.apply(parse_tarif, axis=1)
            
        # 2. Feature Engineering: Cible (Jeune vs Adulte)
        def parse_cible(row):
            text = str(row.get('description', '')) + " " + str(row.get('categorie', ''))
            text = text.lower()
            if any(w in text for w in ['enfant', 'jeunes', 'famille', 'scolaire', 'bébé']): return "Jeune / Famille"
            if any(w in text for w in ['adulte', 'nocturne', 'bar', 'club', '18 ans', 'apéro']): return "Adulte"
            return "Tout public"
        df['cible'] = df.apply(parse_cible, axis=1)

        # 3. Dates parsing
        if 'created_at' in df.columns:
            df['created_at'] = pd.to_datetime(df['created_at'], errors='coerce')
        if 'date_debut' in df.columns:
            df['date_debut'] = pd.to_datetime(df['date_debut'], errors='coerce')
            
        return df
    return pd.DataFrame()

df = load_data()

if df.empty:
    st.error("Aucune donnée trouvée. Veuillez vérifier que le fichier offres_dataset.csv existe.")
    st.stop()

# --- SIDEBAR ---
page = st.sidebar.radio("Navigation Stratégique", [
    "📋 0. Sources & Méthodologie",
    "📌 1. Indicateurs & Distributions", 
    "📈 2. Saisonnalité & Tendances", 
    "🔗 3. Corrélations & Cibles", 
    "🤖 4. Résultats du Modèle IA",
    "🎓 A. Preuves : Stratégie & Projet",
    "🎓 B. Preuves : Data & IA",
    "🎓 C. Preuves : Produit & Bilan"
])

st.sidebar.markdown("---")
st.sidebar.info("**Mémoire M1 - 44Cityzen**\n\nDémonstration de la chaîne de valeur Data : de l'ingestion à la restitution décisionnelle.")

# --- PAGE 0: SOURCES & METHODOLOGIE ---
if page == "📋 0. Sources & Méthodologie":
    st.header("Sources de Données & Méthodologie IA")
    st.markdown("Cette section documente la chaîne complète de traitement des données, de la source brute jusqu'au score de recommandation. Elle constitue la preuve de traçabilité et de reproductibilité exigée par le jury.")

    # --- PIPELINE VISUEL ---
    st.subheader("1. Pipeline de données")
    st.markdown("""
    <div style="background:#fff;border-radius:16px;padding:24px;border:1px solid #e2e8f0;box-shadow:0 4px 15px rgba(0,0,0,0.05);">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="background:#008A3B;color:#fff;padding:12px 18px;border-radius:12px;font-weight:700;font-size:0.9rem;">
                🌐 Open Data<br><span style="font-size:0.75rem;font-weight:400;">Nantes Métropole</span>
            </div>
            <div style="font-size:1.5rem;color:#008A3B;">→</div>
            <div style="background:#FFD100;color:#002B18;padding:12px 18px;border-radius:12px;font-weight:700;font-size:0.9rem;">
                ⚙️ ETL<br><span style="font-size:0.75rem;font-weight:400;">etl_pipeline.py</span>
            </div>
            <div style="font-size:1.5rem;color:#008A3B;">→</div>
            <div style="background:#EBF8F0;color:#002B18;padding:12px 18px;border-radius:12px;font-weight:700;font-size:0.9rem;border:1px solid #008A3B;">
                🗄️ Supabase<br><span style="font-size:0.75rem;font-weight:400;">offres_touristiques</span>
            </div>
            <div style="font-size:1.5rem;color:#008A3B;">→</div>
            <div style="background:#EBF8F0;color:#002B18;padding:12px 18px;border-radius:12px;font-weight:700;font-size:0.9rem;border:1px solid #008A3B;">
                🔢 Features X<br><span style="font-size:0.75rem;font-weight:400;">TF-IDF + signaux</span>
            </div>
            <div style="font-size:1.5rem;color:#008A3B;">→</div>
            <div style="background:#002B18;color:#FFD100;padding:12px 18px;border-radius:12px;font-weight:700;font-size:0.9rem;">
                🤖 Modèle<br><span style="font-size:0.75rem;font-weight:400;">Ridge / MLP</span>
            </div>
            <div style="font-size:1.5rem;color:#008A3B;">→</div>
            <div style="background:#008A3B;color:#fff;padding:12px 18px;border-radius:12px;font-weight:700;font-size:0.9rem;">
                ★ Score Y<br><span style="font-size:0.75rem;font-weight:400;">1.0 → 5.0</span>
            </div>
        </div>
    </div>
    """, unsafe_allow_html=True)
    st.markdown("<br>", unsafe_allow_html=True)

    # --- SOURCES ---
    st.subheader("2. Source des données réelles")
    col_src1, col_src2 = st.columns(2)
    with col_src1:
        st.markdown("""
        <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #e2e8f0;height:100%;">
            <h4 style="color:#008A3B;margin:0 0 10px 0;">🌐 Open Data Nantes Métropole</h4>
            <p style="color:#4A5568;font-size:0.9rem;margin:0;"><b>URL :</b> data.nantesmetropole.fr<br>
            <b>API :</b> OpenAgenda + Datatourisme<br>
            <b>Format :</b> JSON → CSV via ETL<br>
            <b>Licence :</b> Licence Ouverte Etalab 2.0<br>
            <b>RGPD :</b> Données non personnelles (lieux publics)</p>
        </div>
        """, unsafe_allow_html=True)
    with col_src2:
        n_offres = len(df)
        n_villes = df['ville'].nunique()
        n_cols   = 22
        st.markdown(f"""
        <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #e2e8f0;height:100%;">
            <h4 style="color:#008A3B;margin:0 0 10px 0;">📊 Volumétrie du Dataset</h4>
            <table style="width:100%;font-size:0.9rem;color:#4A5568;">
                <tr><td><b>Offres (lignes)</b></td><td style="text-align:right;color:#008A3B;font-weight:700;">{n_offres}</td></tr>
                <tr><td><b>Colonnes</b></td><td style="text-align:right;color:#008A3B;font-weight:700;">{n_cols}</td></tr>
                <tr><td><b>Communes couvertes</b></td><td style="text-align:right;color:#008A3B;font-weight:700;">{n_villes}</td></tr>
                <tr><td><b>Interactions synthétiques</b></td><td style="text-align:right;color:#FFD100;font-weight:700;">8 000</td></tr>
                <tr><td><b>Jeu d'entraînement</b></td><td style="text-align:right;color:#008A3B;font-weight:700;">5 600 (70%)</td></tr>
                <tr><td><b>Jeu de test</b></td><td style="text-align:right;color:#008A3B;font-weight:700;">2 400 (30%)</td></tr>
            </table>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("<br>", unsafe_allow_html=True)

    # --- FEATURES X ---
    st.subheader("3. Construction des features d'entrée (X)")
    st.markdown("""
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
        <div style="background:#EBF8F0;padding:14px;border-radius:10px;border-left:4px solid #008A3B;">
            <b style="color:#008A3B;">⚙️ Phase ENTRAÎNEMENT (hors-ligne, figée)</b><br>
            <span style="color:#4A5568;font-size:0.85rem;">X = [C ∈ {0,1}, T ∈ {0,1}, TF-IDF offre (1 000 dims)]<br>Snapshot figé — <b>22 août 2026 · 367 offres · 8 000 interactions</b></span>
        </div>
        <div style="background:#FFF8DC;padding:14px;border-radius:10px;border-left:4px solid #FFD100;">
            <b style="color:#9B7800;">🚀 Phase INFÉRENCE (production, dynamique)</b><br>
            <span style="color:#4A5568;font-size:0.85rem;">Score hybride : <b>65% Ridge(X) + 35% cosinus sémantique</b><br>Le cosinus différencie les offres au sein d'un même groupe de score Ridge.</span>
        </div>
    </div>
    """, unsafe_allow_html=True)
    feat_df = pd.DataFrame({
        "Feature": ["user_city_match (C)", "user_tag_match (T)", "TF-IDF[0..999]", "cosine_similarity (inférence)"],
        "Type":    ["Binaire {0,1}",  "Binaire {0,1}",  "Float · 1 000 dims", "Float [0,1] · post-processing"],
        "Présence":["Train ✅ Prod ✅", "Train ✅ Prod ✅", "Train ✅ Prod ✅", "Train ❌ Prod ✅"],
        "Rôle":    [
            "Correspondance géographique (même ville que l'offre)",
            "Correspondance thématique binaire (tag profil dans contenu)",
            "Représentation sémantique vectorisée du contenu de l'offre",
            "Pertinence sémantique fine entre requête utilisateur et offre (min-max normalisé)"
        ]
    })
    st.dataframe(feat_df, use_container_width=True, hide_index=True)
    st.info("**Intégrité méthodologique** : C et T restent **binaires en entrée du modèle Ridge** — la formule d'entraînement est intacte. Le score cosinus est ajouté **uniquement à la sortie** (post-processing) pour affiner le classement sans altérer les poids θ appris.")

    st.markdown("<br>", unsafe_allow_html=True)

    # --- CONSTRUCTION DU SCORE Y ---
    st.subheader("4. Formule d'entraînement (Y) et score d'inférence hybride")

    tab_train, tab_inf = st.tabs(["⚙️ Formule d'entraînement (figée)", "🚀 Score d'inférence (production)"])

    with tab_train:
        st.markdown("""
        <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #e2e8f0;">
            <p style="color:#4A5568;margin:0 0 15px 0;">En l'absence d'historique d'interactions réels, la cible <b>Y</b> est générée par des règles métier + bruit gaussien.
            Cette formule est <b>figée au 22 août 2026</b> (snapshot) et ne change pas.</p>
            <p style="text-align:center;font-size:1.1rem;font-weight:700;color:#008A3B;background:#EBF8F0;padding:10px;border-radius:8px;">
                $$Y = \\text{clip}\\Big(2.0 + 1.0 \\cdot C + 1.5 \\cdot T + \\epsilon,\\ 1.0,\\ 5.0\\Big) \\quad C,T \\in \\{0,1\\}$$
            </p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">
                <div style="background:#EBF8F0;padding:14px;border-radius:10px;border-left:4px solid #008A3B;">
                    <b style="color:#008A3B;">Score de base = 2.0</b><br>
                    <span style="color:#4A5568;font-size:0.9rem;">Point de départ neutre (½ de la plage [1,5])</span>
                </div>
                <div style="background:#EBF8F0;padding:14px;border-radius:10px;border-left:4px solid #008A3B;">
                    <b style="color:#008A3B;">+1.0 si $C=1$ (même ville)</b><br>
                    <span style="color:#4A5568;font-size:0.9rem;">Bonus de proximité géographique</span>
                </div>
                <div style="background:#EBF8F0;padding:14px;border-radius:10px;border-left:4px solid #008A3B;">
                    <b style="color:#008A3B;">+1.5 si $T=1$ (tag correspond)</b><br>
                    <span style="color:#4A5568;font-size:0.9rem;">Bonus d'affinité thématique (poids > géo)</span>
                </div>
                <div style="background:#FFF8DC;padding:14px;border-radius:10px;border-left:4px solid #FFD100;">
                    <b style="color:#9B7800;">$\\epsilon \\sim \\mathcal{N}(0,\\, 0.5^2)$</b><br>
                    <span style="color:#4A5568;font-size:0.9rem;">Bruit stochastique — variabilité réaliste</span>
                </div>
            </div>
        </div>
        """, unsafe_allow_html=True)

    with tab_inf:
        st.markdown("""
        <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #e2e8f0;">
            <p style="color:#4A5568;margin:0 0 15px 0;">En production, le score affiché est un <b>score hybride</b> combinant la prédiction Ridge (fidèle à la formule d'entraînement) et la similarité cosinus sémantique (post-processing dynamique).</p>
            <p style="text-align:center;font-size:1.05rem;font-weight:700;color:#002B18;background:#EBF8F0;padding:12px;border-radius:8px;">
                $$\\text{Score}_{\\text{affiché}} = 0.65 \\times \\underbrace{\\frac{\\hat{Y}_{\\text{Ridge}} - 1}{4}}_{\\text{Ridge normalisé ∈ [0,1]}} + 0.35 \\times \\underbrace{\\text{cosine}_{\\text{norm}}}_{\\text{min-max ∈ [0,1]}}$$
            </p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;">
                <div style="background:#EBF8F0;padding:14px;border-radius:10px;border-left:4px solid #008A3B;">
                    <b style="color:#008A3B;">Ridge (65%) — Géo + Thème</b><br>
                    <span style="color:#4A5568;font-size:0.85rem;">Capture la pertinence géographique ($C$) et thématique binaire ($T$). <b>Poids θ figés à l'entraînement.</b></span>
                </div>
                <div style="background:#FFF8DC;padding:14px;border-radius:10px;border-left:4px solid #FFD100;">
                    <b style="color:#9B7800;">Cosinus sémantique (35%) — Différenciation fine</b><br>
                    <span style="color:#4A5568;font-size:0.85rem;">Similarité cosinus normalisée min-max entre requête utilisateur et contenu de l'offre. Amplifie les écarts au sein d'un groupe à score Ridge identique.</span>
                </div>
            </div>
            <p style="color:#4A5568;margin:15px 0 0 0;font-size:0.85rem;">
                <b>Exemple :</b> Deux profils différents à Nantes obtiennent tous deux $C=0$ (hors Nantes). Sans le cosinus, 90% des offres seraient à $\\hat{Y}=3.5$ (62.5%). Avec le cosinus, les offres thématiquement proches du profil remontent, les autres descendent.
            </p>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("<br>", unsafe_allow_html=True)

    # --- EXEMPLE CONCRET ---
    st.subheader("5. Exemple concret : d'une offre réelle à un score prédit")
    import numpy as np, random as rnd
    rnd.seed(1); np.random.seed(1)
    ex_offre = df.sample(1).iloc[0]
    ex_city  = rnd.choice([0, 1])
    ex_tag   = rnd.choice([0, 1])
    ex_base  = 2.0 + (1.0 if ex_city else 0) + (1.5 if ex_tag else 0)
    ex_score = round(max(1.0, min(5.0, ex_base + np.random.normal(0, 0.5))), 2)

    col_ex1, col_ex2 = st.columns([2, 1])
    with col_ex1:
        st.markdown("**Offre source (données réelles)**")
        st.markdown(f"""
        | Champ | Valeur |
        |-------|--------|
        | Nom | {str(ex_offre.get('nom',''))[:60]} |
        | Type | `{ex_offre.get('type_offre','')}` |
        | Ville | {ex_offre.get('ville','')} |
        | Catégorie | {str(ex_offre.get('categorie',''))[:50]} |
        """)
    with col_ex2:
        st.markdown("**Interaction simulée → Score**")
        st.markdown(f"""
        <div style="background:#002B18;color:#fff;padding:16px;border-radius:12px;text-align:center;">
            <div style="font-size:0.8rem;opacity:0.7;">user_city_match = {ex_city}</div>
            <div style="font-size:0.8rem;opacity:0.7;">user_tag_match = {ex_tag}</div>
            <div style="font-size:0.8rem;opacity:0.7;">base = {ex_base:.1f} + bruit</div>
            <hr style="border-color:rgba(255,255,255,0.2);margin:8px 0;">
            <div style="font-size:2rem;font-weight:800;color:#FFD100;">Y = {ex_score}</div>
            <div style="font-size:0.75rem;opacity:0.6;">/5.0</div>
        </div>
        """, unsafe_allow_html=True)

    st.info("**Limite méthodologique documentée** : Le modèle apprend à reproduire ces règles de scoring. Cela constitue une preuve de faisabilité méthodologique. L'évolution prévue (Phase 2) est de collecter de vrais comportements utilisateurs (likes, clics, ajouts au programme) pour réentraîner sur des données réelles.")


# --- PAGE 1: INDICATEURS & DISTRIBUTIONS ---
elif page == "📌 1. Indicateurs & Distributions":
    st.header("Indicateurs Métier et Distributions Globales")
    
    col1, col2, col3, col4 = st.columns(4)
    total_offres = len(df)
    gratuit_count = len(df[df['is_free'] == 'Gratuit'])
    gratuit_percent = (gratuit_count / total_offres) * 100 if total_offres > 0 else 0
    jeune_count = len(df[df['cible'] == 'Jeune / Famille'])
    jeune_percent = (jeune_count / total_offres) * 100 if total_offres > 0 else 0
    
    col1.metric("Total des Offres", f"{total_offres}")
    col2.metric("Offres Gratuites", f"{gratuit_percent:.1f} %")
    col3.metric("Cible Jeune/Famille", f"{jeune_percent:.1f} %")
    col4.metric("Villes Couvertes", f"{df['ville'].nunique()}")
    
    st.markdown("<br>", unsafe_allow_html=True)
    
    col_dist1, col_dist2 = st.columns(2)
    
    with col_dist1:
        st.subheader("1. Distribution : Répartition par Villes (Top 10)")
        top_villes = df['ville'].value_counts().head(10).reset_index()
        top_villes.columns = ['Ville', 'Nombre']
        chart_villes = alt.Chart(top_villes).mark_bar(color='#008A3B', cornerRadiusEnd=5).encode(
            x=alt.X('Nombre:Q', title="Nombre d'offres"),
            y=alt.Y('Ville:N', sort='-x', title=""),
            tooltip=['Ville', 'Nombre']
        ).properties(height=350)
        st.altair_chart(chart_villes, use_container_width=True)
        st.info("**Interprétation Métier** : La distribution géographique confirme l'hypercentralisation sur Nantes. Cela indique un besoin de campagnes ciblées pour valoriser les communes périphériques afin de désengorger le centre-ville.")

    with col_dist2:
        st.subheader("2. Distribution : Analyse de la Tarification")
        tarifs = df['is_free'].value_counts().reset_index()
        tarifs.columns = ['Tarification', 'Nombre']
        chart_tarifs = alt.Chart(tarifs).mark_arc(innerRadius=60).encode(
            theta=alt.Theta(field="Nombre", type="quantitative"),
            color=alt.Color(field="Tarification", type="nominal", scale=alt.Scale(range=['#008A3B', '#FFD100', '#D3D3D3'])),
            tooltip=['Tarification', 'Nombre']
        ).properties(height=350)
        st.altair_chart(chart_tarifs, use_container_width=True)
        st.info("**Interprétation Métier** : Évaluer la part d'offres gratuites vs payantes est essentiel pour garantir l'accessibilité culturelle. Une part de gratuité trop faible pourrait justifier de nouvelles subventions publiques.")


# --- PAGE 2: SAISONNALITE ---
elif page == "📈 2. Saisonnalité & Tendances":
    st.header("Évolution Temporelle et Saisonnalité")
    
    if 'date_debut' in df.columns and not df['date_debut'].isnull().all():
        df_time = df.dropna(subset=['date_debut']).copy()
        # Convert to string YYYY-MM explicitly for Altair Ordinal axis
        df_time['Mois'] = df_time['date_debut'].dt.strftime('%Y-%m')
        time_series = df_time.groupby('Mois').size().reset_index(name='Nombre')
        time_series = time_series.sort_values('Mois')
        
        st.subheader("3. Tendance : Programmation des événements (Saisonnalité)")
        
        # Use native st.bar_chart which is simpler and always works
        st.bar_chart(time_series.set_index('Mois'), color="#008A3B", height=400)
        
        st.info("**Interprétation Métier** : La saisonnalité est un enjeu majeur du tourisme. Cette courbe permet de visualiser les \"creux\" de fréquentation potentiels (ex: période hivernale). L'objectif métier est de lisser cette courbe en stimulant l'événementiel sur les mois les plus faibles, afin de garantir des revenus continus aux commerçants nantais.")
    else:
        st.warning("Les données temporelles (date_debut) ne sont pas suffisantes pour générer cette analyse.")


# --- PAGE 3: CORRELATIONS & SEGMENTATION ---
elif page == "🔗 3. Corrélations & Cibles":
    st.header("Analyses Croisées, Corrélations et Segmentation")
    
    col_seg1, col_seg2 = st.columns(2)
    
    with col_seg1:
        st.subheader("4. Segmentation : Tarification selon le Hub")
        cross_tarif = df.groupby(['type_offre', 'is_free']).size().reset_index(name='Count')
        chart_tarif = alt.Chart(cross_tarif).mark_bar().encode(
            x=alt.X('type_offre:N', title='Hub (Type d\'offre)'),
            y=alt.Y('Count:Q', title='Nombre d\'offres'),
            color=alt.Color('is_free:N', title='Tarification', scale=alt.Scale(range=['#008A3B', '#FFD100', '#999999'])),
            tooltip=['type_offre', 'is_free', 'Count']
        ).properties(height=400)
        st.altair_chart(chart_tarif, use_container_width=True)
        st.info("**Interprétation Métier** : On observe si certains Hubs (ex: Événements) reposent exclusivement sur le modèle payant. Cela aide à équilibrer l'offre pour les foyers modestes.")

    with col_seg2:
        st.subheader("5. Corrélation : Public Cible (Jeune vs Adulte) par Hub")
        cross_cible = pd.crosstab(df['type_offre'], df['cible']).reset_index()
        cross_melt = pd.melt(cross_cible, id_vars=['type_offre'], var_name='Cible', value_name='Total')
        
        chart_corr = alt.Chart(cross_melt).mark_rect().encode(
            x=alt.X('Cible:N', title='Public Cible'),
            y=alt.Y('type_offre:N', title='Hub'),
            color=alt.Color('Total:Q', scale=alt.Scale(scheme='greens')),
            tooltip=['type_offre', 'Cible', 'Total']
        ).properties(height=400)
        st.altair_chart(chart_corr, use_container_width=True)
        st.info("**Interprétation Métier** : La matrice de co-occurrence révèle le positionnement de chaque Hub. Si l'offre nocturne est très 'Adulte', la métropole peut envisager de stimuler la création d'activités 'Jeune / Famille' le week-end pour capter une nouvelle démographie.")


# --- PAGE 4: RESULTATS IA ---
elif page == "🤖 4. Résultats du Modèle IA":
    st.header("Résultats et Évaluation des Modèles IA")
    st.markdown("""
    Protocole expérimental rigoureux : Ridge et MLP entraînés sur le **même jeu d'entraînement (70%)**,
    évalués sur le **même jeu de test (30% indépendant)**. TF-IDF ajusté uniquement sur le train
    pour éviter toute fuite de données vers le test.
    """)
    
    base_dir = os.path.dirname(__file__)
    metrics_path    = os.path.join(base_dir, 'src', 'ml', 'models', 'dl_metrics.json')
    comparison_img  = os.path.join(base_dir, 'src', 'ml', 'models', 'comparison_ridge_vs_mlp.png')
    legacy_img      = os.path.join(base_dir, 'src', 'ml', 'models', 'dl_learning_curve.png')
    
    if os.path.exists(metrics_path):
        with open(metrics_path, 'r') as f:
            m = json.load(f)
        
        # --- Tableau comparatif ---
        st.subheader("Comparaison : Ridge Regression vs Deep Learning (MLPRegressor)")
        
        comp_df = pd.DataFrame({
            "Modèle":   ["Ridge Regression (ML Supervisé)", "MLPRegressor (Deep Learning)"],
            "MAE":      [round(m.get("ridge_mae", 0), 4), round(m.get("mae", 0), 4)],
            "RMSE":     [round(m.get("ridge_rmse", 0), 4), round(m.get("rmse", 0), 4)],
            "R²":       [round(m.get("ridge_r2", 0), 4), round(m.get("r2", 0), 4)],
        })
        st.dataframe(comp_df, use_container_width=True, hide_index=True)
        
        # --- Métriques côte à côte ---
        st.markdown("#### Ridge Regression")
        c1, c2, c3 = st.columns(3)
        c1.metric("MAE",  f"{m.get('ridge_mae', 0):.4f}")
        c2.metric("RMSE", f"{m.get('ridge_rmse', 0):.4f}")
        c3.metric("R²",   f"{m.get('ridge_r2', 0):.4f}")
        
        st.markdown("#### Deep Learning (MLPRegressor)")
        c4, c5, c6 = st.columns(3)
        delta_r2 = m.get('r2', 0) - m.get('ridge_r2', 0)
        c4.metric("MAE",  f"{m.get('mae', 0):.4f}",  delta=f"{m.get('mae', 0) - m.get('ridge_mae', 0):+.4f}", delta_color="inverse")
        c5.metric("RMSE", f"{m.get('rmse', 0):.4f}", delta=f"{m.get('rmse', 0) - m.get('ridge_rmse', 0):+.4f}", delta_color="inverse")
        c6.metric("R²",   f"{m.get('r2', 0):.4f}",   delta=f"{delta_r2:+.4f}")
        
        st.markdown("<br>", unsafe_allow_html=True)
        st.info("""**Interprétation scientifique** : Les deux modèles obtiennent des performances très proches
(R² ≈ 0.78). Le Ridge est légèrement plus performant sur ce jeu synthétique, ce qui s'explique par
la nature linéaire des règles de génération du score Y. Le MLP apporte une modélisation non-linéaire
utile pour des comportements utilisateurs plus complexes. En production, le Ridge est retenu pour
sa légèreté (4 KB vs 3.3 MB), le MLP constituant le modèle expérimental DL requis par le guide.

**Limite documentée** : Les interactions d'entraînement sont synthétiques (règles métier simulées),
pas encore des comportements utilisateurs réels. Le R² mesure donc la capacité du modèle à
reproduire les règles de simulation, pas encore la satisfaction réelle des utilisateurs.""")
    
    # --- Graphiques de comparaison ---
    st.markdown("---")
    if os.path.exists(comparison_img):
        st.subheader("6. Visualisations de la comparaison expérimentale")
        img = Image.open(comparison_img)
        st.image(img, caption="Prédit vs Réel, Distribution des résidus, Courbe d'apprentissage MLP", use_container_width=True)
    elif os.path.exists(legacy_img):
        st.subheader("6. Courbe d'apprentissage (Deep Learning)")
        img = Image.open(legacy_img)
        st.image(img, caption="Evolution de la Loss au fil des itérations", use_container_width=True)
    else:
        st.info("Lancez `python -X utf8 src/ml/train_and_compare.py` pour générer les graphiques.")

# --- PAGE A: STRATÉGIE & PROJET ---
elif page == "🎓 A. Preuves : Stratégie & Projet":
    st.header("Cadrage Stratégique & Management de Projet")
    st.markdown("Cette section rassemble les preuves de gestion de projet (référentiel RNCP 37137).")
    
    st.subheader("1. PESTEL & SWOT")
    c1, c2 = st.columns(2)
    with c1:
        st.markdown("""
        **Matrice PESTEL**
        - **Politique** : Open Data, transparence publique
        - **Économique** : Tourisme local (1.4 Md€/an en 44)
        - **Sociétal** : Recherche de personnalisation, sorties locales
        - **Technologique** : IA, NLP, Cloud Serverless
        - **Environnemental** : Mobilité douce (filtres géo)
        - **Légal** : RGPD, AI Act
        """)
    with c2:
        st.markdown("""
        **Matrice SWOT**
        - **Forces** : Open Data gratuit, algorithme explicable (Ridge)
        - **Faiblesses** : Données d'entraînement synthétiques au lancement
        - **Opportunités** : Partenariats institutionnels, forte demande
        - **Menaces** : Évolution des schémas d'API, concurrence
        """)
        
    st.subheader("2. Matrice des Risques (AMDEC)")
    risk_df = pd.DataFrame({
        "Risque": ["API Indisponible", "Changement de Schéma", "Surapprentissage (Overfit)", "Qualité Données"],
        "Probabilité": ["Moyenne", "Faible", "Moyenne", "Forte"],
        "Impact": ["Fort", "Fort", "Moyen", "Moyen"],
        "Mitigation (Plan B)": ["Cache local CSV", "Validation Pydantic/ETL", "Régularisation / Early Stop", "Nettoyage NLP"]
    })
    st.dataframe(risk_df, use_container_width=True, hide_index=True)
    
    st.subheader("3. WBS (Work Breakdown Structure) & Organisation")
    st.markdown("""
    ```text
    44CITYZEN
    ├── 1. Cadrage (Business Plan, WBS, PESTEL)
    ├── 2. Data Engineering (API Nantes, ETL, Supabase)
    ├── 3. Data Science (EDA, Feature Engineering, Ridge ML, MLP DL)
    ├── 4. Application (React, NLP Chat, Folium)
    └── 5. Restitution (Dashboard Streamlit, Tests)
    ```
    """)
    st.markdown("**Budget MVP estimé** : 15 000 € (Temps homme) / Coûts Cloud : 0 € (Free tiers). **ROI** : Remplacement potentiel des guides papier (50k€).")

# --- PAGE B: DATA & IA ---
elif page == "🎓 B. Preuves : Data & IA":
    st.header("Ingénierie des Données & IA Responsable")
    
    st.subheader("1. Data Lineage & Architecture Globale")
    st.markdown("""
    ```text
    Open Data Nantes Métropole
              ↓ (Extraction & Transformation)
             ETL
              ↓ (Chargement)
           Supabase
              ↓ (Feature Engineering)
    TF-IDF + Signaux Utilisateurs
              ↓
           Modèles ML
    ```
    """)
    
    st.subheader("2. Matrice RGPD & Éthique")
    st.markdown("""
    | Composant | Donnée | Personnelle ? | Base Légale | Mesure de Protection |
    |-----------|--------|---------------|-------------|----------------------|
    | **Offres** | Lieux, horaires | Non | Licence Etalab 2.0 | N/A |
    | **Profil** | Préférences, Ville | Oui | Consentement | RLS Supabase, Minimisation |
    | **IA** | Score Recommandation | Non | Intérêt légitime | Modèle explicable (Ridge) |
    
    *Le système est classé "Risque Minimal" selon le AI Act Européen (pas de décision automatisée impactante).*
    """)
    
    st.subheader("3. Matrice des Expériences Machine Learning")
    exp_df = pd.DataFrame({
        "Expérience": ["E1", "E2", "E3 (Production)", "E4 (DL)"],
        "Modèle": ["Baseline", "Ridge", "Ridge", "MLPRegressor"],
        "Features": ["TF-IDF seul", "Signaux seuls", "TF-IDF + Signaux", "TF-IDF + Signaux"],
        "R² (Test)": ["~0.20", "~0.65", "0.7805", "0.7765"],
        "Conclusion": ["Insuffisant", "Sous-apprentissage", "Optimal (Retenu)", "Similaire (Non-linéarité inutile)"]
    })
    st.dataframe(exp_df, use_container_width=True, hide_index=True)

# --- PAGE C: PRODUIT & BILAN ---
elif page == "🎓 C. Preuves : Produit & Bilan":
    st.header("Application, Tests & Bilan")
    
    st.subheader("1. Architecture Applicative (Chat & Recommandation)")
    st.markdown("""
    <div style="background:#fff;border-radius:16px;padding:20px;border:1px solid #e2e8f0;font-family:monospace;font-size:0.85rem;color:#2D3748;">
        <div style="display:flex;flex-direction:column;gap:6px;">
            <div style="background:#EBF8F0;padding:10px 16px;border-radius:8px;border-left:4px solid #008A3B;"><b>💬 Requête utilisateur</b> — &laquo; Je cherche un musée à Nantes ce week-end &raquo;</div>
            <div style="text-align:center;color:#008A3B;font-size:1.2rem;">↓</div>
            <div style="background:#EBF8F0;padding:10px 16px;border-radius:8px;border-left:4px solid #008A3B;"><b>🧠 Intent Parser (NLP déterministe)</b> — extraction : {hub: CULTURE, ville: Nantes, moment: week-end}</div>
            <div style="text-align:center;color:#008A3B;font-size:1.2rem;">↓</div>
            <div style="background:#EBF8F0;padding:10px 16px;border-radius:8px;border-left:4px solid #008A3B;"><b>👤 Profil utilisateur mis à jour</b> — tags_preferences enrichis en session</div>
            <div style="text-align:center;color:#008A3B;font-size:1.2rem;">↓</div>
            <div style="background:#002B18;padding:10px 16px;border-radius:8px;color:#FFD100;"><b>⚙️ Ridge Regression</b> — X = [C ∈ {0,1}, T ∈ {0,1}, TF-IDF(offre)] → Ŷ ∈ [1, 5]</div>
            <div style="text-align:center;color:#008A3B;font-size:1.2rem;">↓</div>
            <div style="background:#FFF8DC;padding:10px 16px;border-radius:8px;border-left:4px solid #FFD100;"><b>📐 Score hybride</b> — 65% × Ridge normalisé + 35% × cosine sémantique (min-max)</div>
            <div style="text-align:center;color:#008A3B;font-size:1.2rem;">↓</div>
            <div style="background:#008A3B;padding:10px 16px;border-radius:8px;color:#fff;"><b>🏆 Top-K résultats</b> — triés par score hybride · Carte Folium interactive</div>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    st.subheader("2. Tableau Objectifs vs Résultats (KPIs)")
    kpi_df = pd.DataFrame({
        "Objectif (SMART)": ["Volumétrie Offres", "Précision Modèle (R²)", "Composante Deep Learning", "Application Web", "NLP Intégré"],
        "Cible": ["≥ 50", "≥ 0.70", "Oui", "Oui", "Oui"],
        "Résultat": ["367", "0.78", "Oui (MLP)", "Oui (React+Streamlit)", "Oui"],
        "Statut": ["✅ Atteint", "✅ Atteint", "✅ Atteint", "✅ Atteint", "✅ Atteint"]
    })
    st.dataframe(kpi_df, use_container_width=True, hide_index=True)
    
    st.subheader("3. Roadmap & Perspectives (Phase 2)")
    st.markdown("""
    1. **V1 (MVP Actuel)** : Données réelles, interactions d'entraînement synthétiques, règles métier.
    2. **V2 (Collecte)** : Traçabilité des clics, likes et temps de lecture des utilisateurs réels.
    3. **V3 (Réentraînement)** : Remplacement du dataset synthétique par les données comportementales réelles et réévaluation du Ridge vs MLP.
    4. **V4 (Industrialisation)** : Déploiement MLOps (réentraînement automatisé).
    """)

