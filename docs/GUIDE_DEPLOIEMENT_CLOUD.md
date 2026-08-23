# 🚀 Guide de Déploiement Cloud — 44Cityzen

Ce guide détaille les étapes simples pour déployer publiquement les 3 composantes de **44Cityzen** sur le Cloud (100% gratuit).

---

## 🏗️ Résumé de l'Architecture Cloud

```
┌────────────────────────────────────────────────────────────────────────┐
│                        ARCHITECTURE DE PRODUCTION                      │
│                                                                        │
│  1. Frontend React      ──► VERCEL (https://44cityzen.vercel.app)     │
│  2. API Python (ML/NLP) ──► RENDER (https://api-44cityzen.onrender.com)│
│  3. Dashboard Streamlit ──► STREAMLIT CLOUD (share.streamlit.io)       │
│  4. Base de Données     ──► SUPABASE (Cloud PostgreSQL existant)       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Étape 0 : Pousser votre projet sur GitHub

Si ce n'est pas déjà fait :
```bash
git add .
git commit -m "feat: preparation deploiement cloud vercel render streamlit"
git push origin main
```

---

## Étape 1 : Déployer l'API Python sur Render.com (5 min)

1. Rendez-vous sur [render.com](https://render.com) et connectez-vous avec votre compte **GitHub**.
2. Cliquez sur **« New + »** $\to$ **« Web Service »**.
3. Sélectionnez votre repository GitHub `MEMOIRE MASTER 1`.
4. Remplissez les champs de configuration :
   - **Name** : `api-44cityzen`
   - **Language / Runtime** : `Python 3`
   - **Build Command** : `pip install -r requirements.txt`
   - **Start Command** : `python api_server.py`
   - **Instance Type** : `Free`
5. Dans la section **Environment Variables** (cliquez sur *« Add Environment Variable »*) :
   - `SUPABASE_URL` = `votre_url_supabase`
   - `SUPABASE_KEY` = `votre_cle_anon_supabase`
   - `GROQ_API_KEY` = `votre_cle_groq`
6. Cliquez sur **« Create Web Service »**.
7. Une fois déployé, copiez l'URL fournie par Render (ex : `https://api-44cityzen.onrender.com`).

---

## Étape 2 : Déployer le Frontend React sur Vercel (3 min)

1. Rendez-vous sur [vercel.com](https://vercel.com) et connectez-vous avec votre compte **GitHub**.
2. Cliquez sur **« Add New... »** $\to$ **« Project »**.
3. Importez votre repository GitHub `MEMOIRE MASTER 1`.
4. Vercel détecte automatiquement le framework `Vite` :
   - **Framework Preset** : `Vite`
   - **Root Directory** : `./`
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
5. Dans la section **Environment Variables**, ajoutez :
   - **Key** : `VITE_API_URL`
   - **Value** : `https://api-44cityzen.onrender.com` *(l'URL de votre API Render de l'Étape 1)*
6. Cliquez sur **« Deploy »**.
7. En moins de 60 secondes, votre application est en ligne avec une URL en `https://44cityzen-xxx.vercel.app` !

---

## Étape 3 : Déployer le Dashboard Décisionnel sur Streamlit Cloud (2 min)

1. Rendez-vous sur [share.streamlit.io](https://share.streamlit.io) et connectez-vous avec GitHub.
2. Cliquez sur **« Create app »** $\to$ **« Yup, I have an app »**.
3. Renseignez :
   - **Repository** : votre repo GitHub
   - **Branch** : `main`
   - **Main file path** : `dashboard.py`
   - **App URL (optionnel)** : `44cityzen-dashboard`
4. Cliquez sur **« Advanced settings »** $\to$ **« Secrets »** et collez vos clés d'environnement :
   ```toml
   SUPABASE_URL = "votre_url_supabase"
   SUPABASE_KEY = "votre_cle_anon_supabase"
   ```
5. Cliquez sur **« Deploy! »**.
6. Votre tableau de bord est immédiatement accessible à l'adresse : `https://44cityzen-dashboard.streamlit.app`.

---

## ✅ Vérification Finale

- [ ] L'application React sur Vercel charge les offres réelles et permet de s'inscrire / se connecter.
- [ ] Le chat NLP répond et génère des recommandations en direct via l'API Render.
- [ ] Le bouton "Ajouter à mon programme" enregistre dans Supabase.
- [ ] Le Dashboard Streamlit affiche les KPIs, la cartographie Folium et la comparaison Ridge vs MLP.
