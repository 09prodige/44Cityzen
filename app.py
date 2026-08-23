import streamlit as st
import pandas as pd
import folium
from streamlit_folium import st_folium
import os
import sys
from dotenv import load_dotenv

sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from src.ml.recommender import EventRecommender, load_events_from_db
from src.nlp.intent_parser import IntentParser
from src.ml.user_profiler import SWIPE_CARDS, compute_psychological_portrait, save_user_profile

# Configuration Streamlit
st.set_page_config(
    page_title="44Cityzen - Tinder-like Matchmaking Sorties 44",
    page_icon="🏙️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Injection CSS (Glassmorphism, Style Tinder Dark Mode, Typographie Outfit)
st.markdown("""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');
    
    html, body, [class*="css"] {
        font-family: 'Outfit', sans-serif;
    }
    
    .stApp {
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
        color: #f8fafc;
    }
    
    .main-header {
        background: rgba(30, 41, 59, 0.75);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 16px;
        padding: 20px 24px;
        margin-bottom: 20px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }
    
    .main-title {
        background: linear-gradient(90deg, #ec4899, #8b5cf6, #3b82f6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-size: 2.5rem;
        font-weight: 700;
        margin: 0;
    }
    
    .swipe-container {
        background: rgba(30, 41, 59, 0.8);
        border: 1px solid rgba(236, 72, 153, 0.3);
        border-radius: 20px;
        padding: 24px;
        box-shadow: 0 15px 35px rgba(236, 72, 153, 0.15);
        text-align: center;
        max-width: 550px;
        margin: 0 auto;
    }
    
    .card-title {
        font-size: 1.6rem;
        font-weight: 700;
        color: #f472b6;
        margin-top: 12px;
    }

    .card-subtitle {
        font-size: 0.95rem;
        color: #94a3b8;
        margin-bottom: 12px;
    }
    
    .card-question {
        font-size: 1.1rem;
        font-weight: 600;
        color: #f8fafc;
        margin: 16px 0;
    }

    .profile-box {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(139, 92, 246, 0.15));
        border: 1px solid #ec4899;
        border-radius: 16px;
        padding: 20px;
        text-align: center;
        margin-bottom: 24px;
    }
    
    .profile-title {
        font-size: 1.8rem;
        font-weight: 700;
        color: #f472b6;
    }

    .event-card {
        background: rgba(30, 41, 59, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 14px;
    }
    
    .badge-match {
        background: linear-gradient(90deg, #ec4899, #8b5cf6);
        color: white;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 700;
    }
    </style>
""", unsafe_allow_html=True)

# Initialisation de la Session State pour l'Onboarding Tinder-like
if "authenticated" not in st.session_state:
    st.session_state.authenticated = False
if "user_email" not in st.session_state:
    st.session_state.user_email = ""
if "user_nom" not in st.session_state:
    st.session_state.user_nom = ""
if "user_age" not in st.session_state:
    st.session_state.user_age = 25
if "swipe_index" not in st.session_state:
    st.session_state.swipe_index = 0
if "liked_cards" not in st.session_state:
    st.session_state.liked_cards = []
if "swipe_completed" not in st.session_state:
    st.session_state.swipe_completed = False
if "psychological_portrait" not in st.session_state:
    st.session_state.psychological_portrait = ""

# Chargement des événements depuis Supabase
@st.cache_data(ttl=300)
def get_events():
    return load_events_from_db()

df_events = get_events()

# Header Principal
st.markdown("""
    <div class="main-header">
        <h1 class="main-title">🔥 44Cityzen - Matchmaking Sorties & IA (Loire-Atlantique)</h1>
        <p style="color:#cbd5e1; margin-top:4px;">Swipez vos préférences, découvrez votre portrait psychologique et laissez l'IA trouver vos meilleures sorties dans le 44 !</p>
    </div>
""", unsafe_allow_html=True)

# SIDEBAR : Profil Utilisateur & Connexion
with st.sidebar:
    st.image("https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80", use_container_width=True)
    st.markdown("### 👤 Espace Utilisateur")

    
    if not st.session_state.authenticated:
        st.info("👋 Première visite ? Identifiez-vous pour personnaliser votre profil.")
        email_in = st.text_input("Adresse Email", value="alexia@nantes.fr")
        nom_in = st.text_input("Prénom / Pseudo", value="Alexia")
        age_in = st.number_input("Âge", min_value=16, max_value=99, value=24)
        
        if st.button("🚀 Commencer le Matchmaking"):
            st.session_state.authenticated = True
            st.session_state.user_email = email_in
            st.session_state.user_nom = nom_in
            st.session_state.user_age = age_in
            st.rerun()
    else:
        st.success(f"Connecté : **{st.session_state.user_nom}** ({st.session_state.user_age} ans)")
        st.write(f"📧 `{st.session_state.user_email}`")
        
        if st.session_state.swipe_completed:
            st.markdown(f"**Portrait IA :**\n`{st.session_state.psychological_portrait}`")
            if st.button("🔄 Recommencer le Swiping"):
                st.session_state.swipe_completed = False
                st.session_state.swipe_index = 0
                st.session_state.liked_cards = []
                st.rerun()
        
        if st.button("🚪 Déconnexion"):
            st.session_state.authenticated = False
            st.session_state.swipe_completed = False
            st.session_state.swipe_index = 0
            st.rerun()

# CONTENU PRINCIPAL
if not st.session_state.authenticated:
    st.markdown("""
        <div style="text-align: center; padding: 40px;">
            <h2>👋 Bienvenue sur 44Cityzen !</h2>
            <p style="font-size: 1.1rem; color: #94a3b8;">
                Pour obtenir des recommandations personnalisées basées sur l'IA et votre profil psychologique,<br>
                veuillez vous connecter dans le panneau de gauche !
            </p>
        </div>
    """, unsafe_allow_html=True)

elif not st.session_state.swipe_completed:
    # 🃏 PHASE DE SWIPING TINDER-LIKE
    total_cards = len(SWIPE_CARDS)
    current_idx = st.session_state.swipe_index
    
    if current_idx < total_cards:
        card = SWIPE_CARDS[current_idx]
        progress = (current_idx + 1) / total_cards
        st.progress(progress, text=f"Questionnaire Swipe {current_idx + 1} / {total_cards}")
        
        st.markdown(f"""
            <div class="swipe-container">
                <img src="{card['image']}" style="width:100%; height:260px; object-fit:cover; border-radius:12px;">
                <div class="card-title">{card['title']}</div>
                <div class="card-subtitle">{card['subtitle']}</div>
                <div class="card-question">"{card['question']}"</div>
            </div>
        """, unsafe_allow_html=True)
        
        st.write("")
        col_no, col_space, col_yes = st.columns([2, 1, 2])
        with col_no:
            if st.button("❌ Pas trop mon style", use_container_width=True):
                st.session_state.swipe_index += 1
                st.rerun()
        with col_yes:
            if st.button("💖 J'ADORE !", use_container_width=True):
                st.session_state.liked_cards.append(card['id'])
                st.session_state.swipe_index += 1
                st.rerun()
    else:
        # Fin du Swiping -> Calcul du Portrait Psychologique
        portrait = compute_psychological_portrait(st.session_state.liked_cards)
        st.session_state.psychological_portrait = portrait
        st.session_state.swipe_completed = True
        save_user_profile(
            st.session_state.user_email, 
            st.session_state.user_nom, 
            st.session_state.user_age, 
            st.session_state.liked_cards
        )
        st.rerun()

else:
    # 🌟 ESPACE MEMBRE CONNECTÉ & RECOMMANDATIONS IA
    st.markdown(f"""
        <div class="profile-box">
            <h2 style="margin:0;">✨ Portrait Psychologique IA de {st.session_state.user_nom} :</h2>
            <div class="profile-title">{st.session_state.psychological_portrait}</div>
            <p style="color:#cbd5e1; margin-top:8px;">Le modèle de Machine Learning a appris vos préférences d'ambiance et adapte le classement des événements en temps réel.</p>
        </div>
    """, unsafe_allow_html=True)

    tab_recs, tab_map, tab_nlp, tab_gov = st.tabs([
        "🌟 Recommandations IA d'Appétence", 
        "🗺️ Carte Interactive des Sorties (44)", 
        "🗣️ Recherche NLP en Langage Naturel",
        "📑 Gouvernance & Mémoire M1"
    ])

    with tab_recs:
        st.subheader("🎯 Vos Sorties Idéales en Loire-Atlantique")
        
        # Construction du prompt hybride combinant les tags aimés lors du swipe
        liked_tags_list = []
        for c in SWIPE_CARDS:
            if c["id"] in st.session_state.liked_cards:
                liked_tags_list.extend(c["tags"])
        hybrid_query = " ".join(liked_tags_list) if liked_tags_list else "sorties culture musique"

        if not df_events.empty:
            recommender = EventRecommender()
            recommender.fit(df_events)
            recs = recommender.recommend(hybrid_query, top_n=6)
            
            for _, row in recs.iterrows():
                score_pct = int(row['similarity_score'] * 100) + 40
                if score_pct > 99: score_pct = 98
                st.markdown(f"""
                    <div class="event-card">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <h3 style="margin:0; color:#f8fafc;">{row['nom']}</h3>
                            <span class="badge-match">Match IA : {score_pct}%</span>
                        </div>
                        <p style="color:#f472b6; font-size:0.9rem; margin:4px 0 10px 0;">📍 {row['ville']} | 🗓️ Date : {row.get('date_debut', 'Prochainement')} | 🏷️ {row.get('categorie', 'Sortie')}</p>
                        <p style="color:#cbd5e1; font-size:0.92rem;">{row['description']}</p>
                    </div>
                """, unsafe_allow_html=True)
        else:
            st.warning("⚠️ Remplissez d'abord la base Supabase.")

    with tab_map:
        st.subheader("🗺️ Carte Interactive Folium (Loire-Atlantique)")
        if not df_events.empty:
            m = folium.Map(location=[47.2184, -1.5536], zoom_start=11, tiles="Cartodb Positron")
            for _, r in df_events.iterrows():
                lat, lon = r.get('latitude'), r.get('longitude')
                if pd.notnull(lat) and pd.notnull(lon):
                    folium.Marker(
                        [lat, lon],
                        popup=f"<b>{r['nom']}</b><br>{r['ville']}",
                        tooltip=r['nom'],
                        icon=folium.Icon(color="pink", icon="star")
                    ).add_to(m)
            st_folium(m, width=800, height=450)

    with tab_nlp:
        st.subheader("🗣️ Recherche d'Intentions NLP")
        q_nlp = st.text_input("Recherche libre :", "Je cherche une activité calme en famille ce week-end près de Pornic")
        if q_nlp:
            parser = IntentParser()
            intent = parser.parse_query(q_nlp)
            st.json(intent)

    with tab_gov:
        st.subheader("📑 Livrables Management de Projet M1 (RNCP 37137)")
        st.markdown("""
        - **Documentation de la Table des Matières** : [TABLE_DES_MATIERES.md](file:///c:/DORANCO/MASTER%201/MEMOIRE%20MASTER%201/docs/TABLE_DES_MATIERES.md)
        - **Matrice des Risques AMDEC** : [AMDEC_MATRICE.md](file:///c:/DORANCO/MASTER%201/MEMOIRE%20MASTER%201/docs/AMDEC_MATRICE.md)
        - **Work Breakdown Structure (WBS)** : [WBS_DECOUPAGE.md](file:///c:/DORANCO/MASTER%201/MEMOIRE%20MASTER%201/docs/WBS_DECOUPAGE.md)
        - **Diagramme de Gantt** : [GANTT_PLANNING.md](file:///c:/DORANCO/MASTER%201/MEMOIRE%20MASTER%201/docs/GANTT_PLANNING.md)
        - **Manuscrit Complet du Mémoire M1** : [MEMOIRE_M1_44CITYZEN.md](file:///c:/DORANCO/MASTER%201/MEMOIRE%20MASTER%201/docs/MEMOIRE_M1_44CITYZEN.md)
        """)
