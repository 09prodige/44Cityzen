-- ======================================================
-- Projet 44Cityzen - Schema Supabase V2 (Tables & Profils)
-- ======================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Table unifiée des offres en Loire-Atlantique (44)
-- Gère les événements, les restaurants, les hôtels, la culture et les loisirs
CREATE TABLE IF NOT EXISTS offres_touristiques (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    nom TEXT NOT NULL,
    description TEXT,
    type_offre TEXT NOT NULL, -- 'EVENEMENT', 'RESTAURANT', 'HOTEL', 'CULTURE', 'LOISIR'
    date_debut DATE,
    date_fin DATE,
    ville TEXT,
    adresse TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    categorie TEXT,
    lien_image TEXT,
    -- Nouvelles colonnes V2 : Contact & Informations Pratiques
    telephone TEXT,
    site_web TEXT,
    horaires_ouverture TEXT,
    tarifs TEXT,
    moyens_paiement TEXT[],
    animaux_acceptes BOOLEAN,
    accessibilite_pmr BOOLEAN,
    equipements TEXT[],
    langues_accueil TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(nom)
);

-- Ajout des colonnes V2 si la table existe déjà (idempotent via ALTER TABLE)
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS adresse TEXT;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS telephone TEXT;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS site_web TEXT;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS horaires_ouverture TEXT;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS tarifs TEXT;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS moyens_paiement TEXT[];
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS animaux_acceptes BOOLEAN;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS accessibilite_pmr BOOLEAN;
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS equipements TEXT[];
ALTER TABLE offres_touristiques ADD COLUMN IF NOT EXISTS langues_accueil TEXT[];

-- 2. Table des Utilisateurs & Profils Psychologiques (V2 Étendu)
CREATE TABLE IF NOT EXISTS utilisateurs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    nom TEXT NOT NULL,
    age INT,
    portrait_psy TEXT,
    tags_preferences TEXT[],
    vector_profile JSONB,
    -- Identité & Géo
    ville_residence TEXT,
    profession TEXT,
    -- Mobilité & Transport
    moyen_transport TEXT, -- 'voiture', 'velo', 'transports', 'marche'
    -- Statut Familial & Social
    situation_familiale TEXT, -- 'solo', 'couple', 'parent', 'amis'
    age_enfants INT[],
    -- Préférences Alimentaires
    regimes_alimentaires TEXT[], -- ['vegetarien', 'halal', 'sans_gluten', 'vegan', 'sans_lactose']
    -- Budget & Pouvoir d'achat
    budget_sortie TEXT, -- 'petit_budget', 'intermediaire', 'confort', 'luxe'
    -- Accessibilité & Inclusivité
    besoin_pmr BOOLEAN DEFAULT FALSE,
    animaux_compagnie BOOLEAN DEFAULT FALSE,
    -- Sport & Activité Physique
    pratique_sport BOOLEAN DEFAULT FALSE,
    sports_pratiques TEXT[], -- ['running', 'velo', 'yoga', 'natation']
    -- Rythme de Vie
    rythme_vie TEXT, -- 'matin', 'nocturne', 'weekend'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ajout des colonnes V2 si la table utilisateurs existe déjà
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS ville_residence TEXT;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS profession TEXT;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS moyen_transport TEXT;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS situation_familiale TEXT;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS age_enfants INT[];
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS regimes_alimentaires TEXT[];
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS budget_sortie TEXT;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS besoin_pmr BOOLEAN DEFAULT FALSE;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS animaux_compagnie BOOLEAN DEFAULT FALSE;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS pratique_sport BOOLEAN DEFAULT FALSE;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS sports_pratiques TEXT[];
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS rythme_vie TEXT;

-- 3. Table des Swipes (Interactions Tinder-like)
CREATE TABLE IF NOT EXISTS interactions_swipe (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES utilisateurs(id) ON DELETE CASCADE,
    card_id TEXT NOT NULL,
    vote_like BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table des Recherches du Chat (Apprentissage comportemental)
CREATE TABLE IF NOT EXISTS historique_chat (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES utilisateurs(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    hub_detecte TEXT,
    tags_extraits TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_offres_ville ON offres_touristiques(ville);
CREATE INDEX IF NOT EXISTS idx_offres_type ON offres_touristiques(type_offre);
CREATE INDEX IF NOT EXISTS idx_utilisateurs_email ON utilisateurs(email);
CREATE INDEX IF NOT EXISTS idx_chat_user ON historique_chat(user_id);

-- Désactiver le RLS pour la démonstration
ALTER TABLE offres_touristiques DISABLE ROW LEVEL SECURITY;
ALTER TABLE utilisateurs DISABLE ROW LEVEL SECURITY;
ALTER TABLE interactions_swipe DISABLE ROW LEVEL SECURITY;
ALTER TABLE historique_chat DISABLE ROW LEVEL SECURITY;
