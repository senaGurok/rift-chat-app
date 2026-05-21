-- ═══════════════════════════════════════════════════════════════════════════════
-- 🎮 RIFT PREMIUM COSMETIC SYSTEM - SUPABASE MIGRATION
-- Version: 1.0.0
-- Date: 2026-01-10
-- 
-- Bu dosya güvenlidir - mevcut tablolar varsa atlar, yoksa oluşturur
-- Supabase SQL Editor'de çalıştırabilirsiniz
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 1: ENUM TİPLERİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Membership tier enum
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'membership_tier') THEN
        CREATE TYPE membership_tier AS ENUM ('free', 'rift_plus', 'rift_pro', 'rift_ultimate');
    END IF;
END $$;

-- Cosmetic type enum
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cosmetic_type') THEN
        CREATE TYPE cosmetic_type AS ENUM (
            'profile_frame',
            'banner',
            'avatar_effect',
            'name_effect',
            'card_effect',
            'chat_bubble',
            'status_icon',
            'emoji_pack',
            'sound_pack',
            'theme',
            'title'
        );
    END IF;
END $$;

-- Rarity level enum
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rarity_level') THEN
        CREATE TYPE rarity_level AS ENUM (
            'common',
            'uncommon',
            'rare',
            'epic',
            'legendary',
            'mythic',
            'exclusive'
        );
    END IF;
END $$;

-- Transaction type enum
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'coin_transaction_type') THEN
        CREATE TYPE coin_transaction_type AS ENUM (
            'purchase',
            'spend',
            'gift_received',
            'gift_sent',
            'refund',
            'admin',
            'achievement',
            'daily_reward'
        );
    END IF;
END $$;

-- Acquisition method enum
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'acquisition_method') THEN
        CREATE TYPE acquisition_method AS ENUM (
            'purchase',
            'achievement',
            'gift',
            'admin',
            'event',
            'drop',
            'daily_reward'
        );
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 2: PROFILES TABLOSU GÜNCELLEMESİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Profiles tablosuna yeni kolonlar ekle (varsa atla)
DO $$ 
BEGIN 
    -- membership_tier kolonu
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'membership_tier') THEN
        ALTER TABLE profiles ADD COLUMN membership_tier membership_tier DEFAULT 'free';
    END IF;
    
    -- rift_coins kolonu
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'rift_coins') THEN
        ALTER TABLE profiles ADD COLUMN rift_coins INTEGER DEFAULT 100;
    END IF;
    
    -- lifetime_coins_earned kolonu
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'lifetime_coins_earned') THEN
        ALTER TABLE profiles ADD COLUMN lifetime_coins_earned INTEGER DEFAULT 0;
    END IF;
    
    -- membership_expires_at kolonu
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'membership_expires_at') THEN
        ALTER TABLE profiles ADD COLUMN membership_expires_at TIMESTAMPTZ;
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 3: KOZMETİK TABLOLARI
-- ═══════════════════════════════════════════════════════════════════════════════

-- Ana kozmetik tablosu
CREATE TABLE IF NOT EXISTS cosmetics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type cosmetic_type NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    rarity rarity_level DEFAULT 'common',
    
    -- Görsel assets
    preview_url TEXT,
    asset_url TEXT,
    animation_data JSONB,
    
    -- Stil verileri
    css_properties JSONB,
    effect_config JSONB,
    keyframes TEXT,
    
    -- Erişim koşulları
    required_tier membership_tier,
    required_achievement_id UUID,
    is_purchasable BOOLEAN DEFAULT true,
    coin_price INTEGER DEFAULT 0,
    real_price DECIMAL(10,2),
    
    -- Süre ve limitler
    is_limited BOOLEAN DEFAULT false,
    available_until TIMESTAMPTZ,
    max_owners INTEGER,
    current_owners INTEGER DEFAULT 0,
    
    -- Meta
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profil çerçeveleri detay tablosu
CREATE TABLE IF NOT EXISTS profile_frames (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Çerçeve özellikleri
    frame_type TEXT DEFAULT 'static', -- 'static', 'animated', 'reactive', 'particle'
    border_width INTEGER DEFAULT 4,
    border_style TEXT DEFAULT 'solid',
    border_radius INTEGER DEFAULT 50,
    
    -- Renk/Gradient
    border_color TEXT,
    gradient_colors TEXT[],
    gradient_angle INTEGER DEFAULT 0,
    gradient_type TEXT, -- 'linear', 'radial', 'conic'
    
    -- Animasyon
    animation_type TEXT, -- 'rotate', 'pulse', 'glow', 'rainbow', 'particle', 'holographic'
    animation_speed TEXT DEFAULT 'medium',
    animation_css TEXT,
    
    -- Parçacık efektleri
    particle_type TEXT, -- 'sparkle', 'fire', 'ice', 'hearts', 'stars'
    particle_count INTEGER DEFAULT 0,
    particle_config JSONB,
    
    -- Glow efekti
    glow_enabled BOOLEAN DEFAULT false,
    glow_color TEXT,
    glow_intensity INTEGER DEFAULT 5,
    glow_animation BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Banner tasarımları tablosu
CREATE TABLE IF NOT EXISTS banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Banner özellikleri
    banner_type TEXT DEFAULT 'static', -- 'static', 'animated', 'video', 'interactive'
    image_url TEXT,
    video_url TEXT,
    
    -- Gradient banner
    gradient_colors TEXT[],
    gradient_type TEXT,
    gradient_angle INTEGER,
    
    -- Animasyon
    animation_type TEXT, -- 'parallax', 'wave', 'particles', 'aurora', 'matrix'
    animation_config JSONB,
    
    -- Overlay efektleri
    overlay_pattern TEXT, -- 'dots', 'lines', 'grid', 'noise'
    overlay_opacity DECIMAL(3,2) DEFAULT 0.1,
    
    -- Boyut
    aspect_ratio TEXT DEFAULT '3:1',
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Kart efektleri tablosu
CREATE TABLE IF NOT EXISTS card_effects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Efekt türü
    effect_type TEXT, -- 'holographic', 'glassmorphism', '3d', 'neon', 'aurora'
    
    -- Arka plan
    background_type TEXT, -- 'solid', 'gradient', 'image', 'animated'
    background_value TEXT,
    background_blur INTEGER DEFAULT 0,
    
    -- Border efektleri
    border_style TEXT,
    border_glow BOOLEAN DEFAULT false,
    border_animation TEXT,
    
    -- Shadow
    shadow_type TEXT, -- 'none', 'subtle', 'medium', 'dramatic', 'neon'
    shadow_color TEXT,
    
    -- Hover efektleri
    hover_scale DECIMAL(3,2) DEFAULT 1.05,
    hover_rotate INTEGER DEFAULT 0,
    hover_glow BOOLEAN DEFAULT false,
    hover_lift INTEGER DEFAULT 10,
    
    -- Özel efektler
    holographic_enabled BOOLEAN DEFAULT false,
    holographic_colors TEXT[],
    particle_overlay BOOLEAN DEFAULT false,
    particle_type TEXT,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- İsim efektleri tablosu
CREATE TABLE IF NOT EXISTS name_effects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Renk/Gradient
    color_type TEXT, -- 'solid', 'gradient', 'rainbow', 'animated'
    colors TEXT[],
    gradient_angle INTEGER,
    
    -- Animasyon
    animation_type TEXT, -- 'none', 'wave', 'bounce', 'glow', 'typewriter', 'glitch'
    animation_speed TEXT DEFAULT 'medium',
    
    -- Text efektleri
    text_shadow TEXT,
    text_glow BOOLEAN DEFAULT false,
    text_glow_color TEXT,
    
    -- Font
    font_family TEXT,
    font_weight INTEGER,
    letter_spacing DECIMAL(3,2),
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 4: ENVANTER VE EQUIPPED SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Kullanıcı envanteri
CREATE TABLE IF NOT EXISTS user_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Edinim bilgisi
    acquired_at TIMESTAMPTZ DEFAULT now(),
    acquired_via acquisition_method DEFAULT 'purchase',
    acquired_from UUID, -- Hediye eden/admin user_id
    
    -- Kullanım durumu
    is_equipped BOOLEAN DEFAULT false,
    equipped_at TIMESTAMPTZ,
    
    -- Özel durumlar
    is_tradeable BOOLEAN DEFAULT true,
    expires_at TIMESTAMPTZ,
    serial_number INTEGER,
    
    UNIQUE(user_id, cosmetic_id)
);

-- Aktif kozmetik seçimleri
CREATE TABLE IF NOT EXISTS user_equipped_cosmetics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    
    -- Her slot için seçili kozmetik
    profile_frame_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    banner_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    avatar_effect_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    name_effect_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    card_effect_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    chat_bubble_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    status_icon_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    active_title_id UUID REFERENCES cosmetics(id) ON DELETE SET NULL,
    
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 5: COİN VE MAĞAZA SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Coin paketleri
CREATE TABLE IF NOT EXISTS coin_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    coin_amount INTEGER NOT NULL,
    bonus_coins INTEGER DEFAULT 0,
    price DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'TRY',
    
    -- Görsel
    icon TEXT,
    badge_text TEXT,
    highlight BOOLEAN DEFAULT false,
    
    -- Limitler
    is_active BOOLEAN DEFAULT true,
    is_limited BOOLEAN DEFAULT false,
    available_until TIMESTAMPTZ,
    purchase_limit INTEGER,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Coin işlem geçmişi
CREATE TABLE IF NOT EXISTS coin_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    amount INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    
    transaction_type coin_transaction_type,
    reference_id UUID,
    reference_type TEXT,
    
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Mağaza öne çıkan öğeler
CREATE TABLE IF NOT EXISTS store_featured (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    featured_type TEXT, -- 'daily', 'weekly', 'special', 'new', 'ending_soon'
    discount_percent INTEGER DEFAULT 0,
    discounted_price INTEGER,
    
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    position INTEGER DEFAULT 0,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 6: GÜNLÜK ÖDÜL SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Günlük ödül tanımları
CREATE TABLE IF NOT EXISTS daily_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day_number INTEGER NOT NULL UNIQUE,
    
    reward_type TEXT, -- 'coins', 'cosmetic', 'mystery_box'
    coin_amount INTEGER,
    cosmetic_id UUID REFERENCES cosmetics(id),
    
    is_milestone BOOLEAN DEFAULT false,
    multiplier DECIMAL(3,2) DEFAULT 1.0,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Kullanıcı günlük ödül durumu
CREATE TABLE IF NOT EXISTS user_daily_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_claim_date DATE,
    total_claims INTEGER DEFAULT 0,
    
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 7: ÜYELİK GEÇMİŞİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Tier geçmişi (upgrade/downgrade tracking)
CREATE TABLE IF NOT EXISTS membership_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    from_tier membership_tier,
    to_tier membership_tier,
    changed_at TIMESTAMPTZ DEFAULT now(),
    changed_by UUID REFERENCES auth.users(id),
    reason TEXT,
    expires_at TIMESTAMPTZ
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 8: BAŞARIM-ÖDÜL BAĞLANTISI
-- ═══════════════════════════════════════════════════════════════════════════════

-- Başarımların açtığı kozmetikler
CREATE TABLE IF NOT EXISTS achievement_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    achievement_id UUID,
    
    reward_type TEXT, -- 'cosmetic', 'coins', 'title', 'badge'
    cosmetic_id UUID REFERENCES cosmetics(id),
    coin_amount INTEGER,
    
    is_guaranteed BOOLEAN DEFAULT true,
    drop_chance DECIMAL(5,4) DEFAULT 1.0,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 9: İNDEXLER (PERFORMANS)
-- ═══════════════════════════════════════════════════════════════════════════════

-- Cosmetics indexleri
CREATE INDEX IF NOT EXISTS idx_cosmetics_type ON cosmetics(type);
CREATE INDEX IF NOT EXISTS idx_cosmetics_rarity ON cosmetics(rarity);
CREATE INDEX IF NOT EXISTS idx_cosmetics_required_tier ON cosmetics(required_tier);
CREATE INDEX IF NOT EXISTS idx_cosmetics_is_active ON cosmetics(is_active);

-- User inventory indexleri
CREATE INDEX IF NOT EXISTS idx_user_inventory_user_id ON user_inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_user_inventory_cosmetic_id ON user_inventory(cosmetic_id);
CREATE INDEX IF NOT EXISTS idx_user_inventory_equipped ON user_inventory(is_equipped);

-- Coin transactions indexleri
CREATE INDEX IF NOT EXISTS idx_coin_transactions_user_id ON coin_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_coin_transactions_created_at ON coin_transactions(created_at DESC);

-- Store featured indexleri
CREATE INDEX IF NOT EXISTS idx_store_featured_active ON store_featured(is_active, start_date, end_date);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 10: RLS POLİTİKALARI
-- ═══════════════════════════════════════════════════════════════════════════════

-- RLS'i etkinleştir
ALTER TABLE cosmetics ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_frames ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_effects ENABLE ROW LEVEL SECURITY;
ALTER TABLE name_effects ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_equipped_cosmetics ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_featured ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_daily_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievement_rewards ENABLE ROW LEVEL SECURITY;

-- Kozmetikler herkese görünür (mağaza için)
DROP POLICY IF EXISTS "Cosmetics are viewable by everyone" ON cosmetics;
CREATE POLICY "Cosmetics are viewable by everyone" ON cosmetics
    FOR SELECT USING (is_active = true);

-- Kozmetik detay tabloları
DROP POLICY IF EXISTS "Profile frames are viewable by everyone" ON profile_frames;
CREATE POLICY "Profile frames are viewable by everyone" ON profile_frames
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Banners are viewable by everyone" ON banners;
CREATE POLICY "Banners are viewable by everyone" ON banners
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Card effects are viewable by everyone" ON card_effects;
CREATE POLICY "Card effects are viewable by everyone" ON card_effects
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Name effects are viewable by everyone" ON name_effects;
CREATE POLICY "Name effects are viewable by everyone" ON name_effects
    FOR SELECT USING (true);

-- Kullanıcı kendi envanterini görebilir
DROP POLICY IF EXISTS "Users can view own inventory" ON user_inventory;
CREATE POLICY "Users can view own inventory" ON user_inventory
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert to own inventory" ON user_inventory;
CREATE POLICY "Users can insert to own inventory" ON user_inventory
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own inventory" ON user_inventory;
CREATE POLICY "Users can update own inventory" ON user_inventory
    FOR UPDATE USING (auth.uid() = user_id);

-- Equipped cosmetics
DROP POLICY IF EXISTS "Users can view own equipped" ON user_equipped_cosmetics;
CREATE POLICY "Users can view own equipped" ON user_equipped_cosmetics
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own equipped" ON user_equipped_cosmetics;
CREATE POLICY "Users can manage own equipped" ON user_equipped_cosmetics
    FOR ALL USING (auth.uid() = user_id);

-- Başka kullanıcıların equipped kozmetiklerini de görebilir (profil için)
DROP POLICY IF EXISTS "Users can view others equipped" ON user_equipped_cosmetics;
CREATE POLICY "Users can view others equipped" ON user_equipped_cosmetics
    FOR SELECT USING (true);

-- Coin packages herkese görünür
DROP POLICY IF EXISTS "Coin packages are viewable by everyone" ON coin_packages;
CREATE POLICY "Coin packages are viewable by everyone" ON coin_packages
    FOR SELECT USING (is_active = true);

-- Coin transactions sadece kendi
DROP POLICY IF EXISTS "Users can view own transactions" ON coin_transactions;
CREATE POLICY "Users can view own transactions" ON coin_transactions
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own transactions" ON coin_transactions;
CREATE POLICY "Users can create own transactions" ON coin_transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Store featured herkese görünür
DROP POLICY IF EXISTS "Store featured is viewable by everyone" ON store_featured;
CREATE POLICY "Store featured is viewable by everyone" ON store_featured
    FOR SELECT USING (is_active = true);

-- Daily rewards herkese görünür
DROP POLICY IF EXISTS "Daily rewards are viewable by everyone" ON daily_rewards;
CREATE POLICY "Daily rewards are viewable by everyone" ON daily_rewards
    FOR SELECT USING (true);

-- User daily rewards sadece kendi
DROP POLICY IF EXISTS "Users can view own daily rewards" ON user_daily_rewards;
CREATE POLICY "Users can view own daily rewards" ON user_daily_rewards
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own daily rewards" ON user_daily_rewards;
CREATE POLICY "Users can manage own daily rewards" ON user_daily_rewards
    FOR ALL USING (auth.uid() = user_id);

-- Membership history sadece kendi
DROP POLICY IF EXISTS "Users can view own membership history" ON membership_history;
CREATE POLICY "Users can view own membership history" ON membership_history
    FOR SELECT USING (auth.uid() = user_id);

-- Achievement rewards herkese görünür
DROP POLICY IF EXISTS "Achievement rewards are viewable by everyone" ON achievement_rewards;
CREATE POLICY "Achievement rewards are viewable by everyone" ON achievement_rewards
    FOR SELECT USING (true);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 11: YARDIMCI FONKSİYONLAR
-- ═══════════════════════════════════════════════════════════════════════════════

-- Kullanıcı tier indirimini hesapla
CREATE OR REPLACE FUNCTION get_tier_discount(user_tier membership_tier)
RETURNS INTEGER AS $$
BEGIN
    CASE user_tier
        WHEN 'free' THEN RETURN 0;
        WHEN 'rift_plus' THEN RETURN 10;
        WHEN 'rift_pro' THEN RETURN 25;
        WHEN 'rift_ultimate' THEN RETURN 40;
        ELSE RETURN 0;
    END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- İndirimli fiyat hesapla
CREATE OR REPLACE FUNCTION get_discounted_price(base_price INTEGER, user_tier membership_tier)
RETURNS INTEGER AS $$
DECLARE
    discount INTEGER;
BEGIN
    discount := get_tier_discount(user_tier);
    RETURN FLOOR(base_price * (1 - discount::DECIMAL / 100));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Kullanıcının kozmetik satın alıp alamayacağını kontrol et
CREATE OR REPLACE FUNCTION can_purchase_cosmetic(
    p_user_id UUID,
    p_cosmetic_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_tier membership_tier;
    v_user_coins INTEGER;
    v_cosmetic RECORD;
    v_discounted_price INTEGER;
BEGIN
    -- Kullanıcı bilgilerini al
    SELECT membership_tier, rift_coins INTO v_user_tier, v_user_coins
    FROM profiles WHERE id = p_user_id;
    
    -- Kozmetik bilgilerini al
    SELECT * INTO v_cosmetic FROM cosmetics WHERE id = p_cosmetic_id;
    
    -- Zaten sahip mi?
    IF EXISTS (SELECT 1 FROM user_inventory WHERE user_id = p_user_id AND cosmetic_id = p_cosmetic_id) THEN
        RETURN FALSE;
    END IF;
    
    -- Tier yeterli mi?
    IF v_cosmetic.required_tier IS NOT NULL THEN
        CASE v_user_tier
            WHEN 'free' THEN
                IF v_cosmetic.required_tier != 'free' THEN RETURN FALSE; END IF;
            WHEN 'rift_plus' THEN
                IF v_cosmetic.required_tier IN ('rift_pro', 'rift_ultimate') THEN RETURN FALSE; END IF;
            WHEN 'rift_pro' THEN
                IF v_cosmetic.required_tier = 'rift_ultimate' THEN RETURN FALSE; END IF;
            ELSE NULL;
        END CASE;
    END IF;
    
    -- Satın alınabilir mi?
    IF NOT v_cosmetic.is_purchasable THEN RETURN FALSE; END IF;
    
    -- Fiyat yeterli mi?
    v_discounted_price := get_discounted_price(v_cosmetic.coin_price, v_user_tier);
    IF v_user_coins < v_discounted_price THEN RETURN FALSE; END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Kozmetik satın al
CREATE OR REPLACE FUNCTION purchase_cosmetic(
    p_user_id UUID,
    p_cosmetic_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_user_tier membership_tier;
    v_user_coins INTEGER;
    v_cosmetic RECORD;
    v_discounted_price INTEGER;
    v_new_balance INTEGER;
BEGIN
    -- Kullanıcı bilgilerini al
    SELECT membership_tier, rift_coins INTO v_user_tier, v_user_coins
    FROM profiles WHERE id = p_user_id;
    
    -- Kozmetik bilgilerini al
    SELECT * INTO v_cosmetic FROM cosmetics WHERE id = p_cosmetic_id;
    
    -- Kontrol et
    IF NOT can_purchase_cosmetic(p_user_id, p_cosmetic_id) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Cannot purchase');
    END IF;
    
    -- Fiyatı hesapla
    v_discounted_price := get_discounted_price(v_cosmetic.coin_price, v_user_tier);
    v_new_balance := v_user_coins - v_discounted_price;
    
    -- Coins'i düş
    UPDATE profiles SET rift_coins = v_new_balance WHERE id = p_user_id;
    
    -- Envantere ekle
    INSERT INTO user_inventory (user_id, cosmetic_id, acquired_via)
    VALUES (p_user_id, p_cosmetic_id, 'purchase');
    
    -- Transaction kaydet
    INSERT INTO coin_transactions (user_id, amount, balance_after, transaction_type, reference_id, reference_type, description)
    VALUES (p_user_id, -v_discounted_price, v_new_balance, 'spend', p_cosmetic_id, 'cosmetic', 'Kozmetik satın alımı: ' || v_cosmetic.name);
    
    -- Eğer limited ise owner sayısını artır
    IF v_cosmetic.is_limited THEN
        UPDATE cosmetics SET current_owners = current_owners + 1 WHERE id = p_cosmetic_id;
    END IF;
    
    RETURN jsonb_build_object(
        'success', true,
        'cosmetic_id', p_cosmetic_id,
        'price_paid', v_discounted_price,
        'new_balance', v_new_balance
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Günlük ödül talep et
CREATE OR REPLACE FUNCTION claim_daily_reward(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_user_daily RECORD;
    v_current_day INTEGER;
    v_reward RECORD;
    v_user_coins INTEGER;
    v_new_balance INTEGER;
BEGIN
    -- Kullanıcının günlük ödül durumunu al veya oluştur
    SELECT * INTO v_user_daily FROM user_daily_rewards WHERE user_id = p_user_id;
    
    IF NOT FOUND THEN
        INSERT INTO user_daily_rewards (user_id, current_streak, last_claim_date, total_claims)
        VALUES (p_user_id, 0, NULL, 0)
        RETURNING * INTO v_user_daily;
    END IF;
    
    -- Bugün zaten talep edilmiş mi?
    IF v_user_daily.last_claim_date = CURRENT_DATE THEN
        RETURN jsonb_build_object('success', false, 'error', 'Already claimed today');
    END IF;
    
    -- Streak hesapla
    IF v_user_daily.last_claim_date = CURRENT_DATE - 1 THEN
        -- Streak devam ediyor
        v_current_day := LEAST(v_user_daily.current_streak + 1, 30);
    ELSE
        -- Streak kırıldı, 1'den başla
        v_current_day := 1;
    END IF;
    
    -- Ödülü bul (veya varsayılan)
    SELECT * INTO v_reward FROM daily_rewards WHERE day_number = v_current_day;
    
    IF NOT FOUND THEN
        -- Varsayılan: gün numarası * 5 coin
        SELECT rift_coins INTO v_user_coins FROM profiles WHERE id = p_user_id;
        v_new_balance := v_user_coins + (v_current_day * 5);
        
        UPDATE profiles SET rift_coins = v_new_balance WHERE id = p_user_id;
        
        INSERT INTO coin_transactions (user_id, amount, balance_after, transaction_type, description)
        VALUES (p_user_id, v_current_day * 5, v_new_balance, 'daily_reward', 'Günlük ödül - Gün ' || v_current_day);
    ELSE
        -- Ödül tipine göre işlem yap
        IF v_reward.reward_type = 'coins' AND v_reward.coin_amount IS NOT NULL THEN
            SELECT rift_coins INTO v_user_coins FROM profiles WHERE id = p_user_id;
            v_new_balance := v_user_coins + FLOOR(v_reward.coin_amount * v_reward.multiplier);
            
            UPDATE profiles SET rift_coins = v_new_balance WHERE id = p_user_id;
            
            INSERT INTO coin_transactions (user_id, amount, balance_after, transaction_type, description)
            VALUES (p_user_id, FLOOR(v_reward.coin_amount * v_reward.multiplier), v_new_balance, 'daily_reward', 
                    CASE WHEN v_reward.is_milestone THEN 'Milestone Ödülü! Gün ' ELSE 'Günlük ödül - Gün ' END || v_current_day);
        END IF;
    END IF;
    
    -- Kullanıcı durumunu güncelle
    UPDATE user_daily_rewards SET
        current_streak = v_current_day,
        longest_streak = GREATEST(longest_streak, v_current_day),
        last_claim_date = CURRENT_DATE,
        total_claims = total_claims + 1,
        updated_at = now()
    WHERE user_id = p_user_id;
    
    RETURN jsonb_build_object(
        'success', true,
        'day', v_current_day,
        'reward_type', COALESCE(v_reward.reward_type, 'coins'),
        'coin_amount', COALESCE(FLOOR(v_reward.coin_amount * COALESCE(v_reward.multiplier, 1)), v_current_day * 5),
        'is_milestone', COALESCE(v_reward.is_milestone, false)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 12: VARSAYILAN GÜNLÜK ÖDÜLLER
-- ═══════════════════════════════════════════════════════════════════════════════

-- Varsayılan günlük ödülleri ekle (varsa atla)
INSERT INTO daily_rewards (day_number, reward_type, coin_amount, is_milestone, multiplier)
VALUES 
    (1, 'coins', 5, false, 1.0),
    (2, 'coins', 10, false, 1.0),
    (3, 'coins', 15, false, 1.0),
    (4, 'coins', 20, false, 1.0),
    (5, 'coins', 25, false, 1.0),
    (6, 'coins', 30, false, 1.0),
    (7, 'coins', 50, true, 1.5),
    (14, 'coins', 100, true, 2.0),
    (21, 'coins', 150, true, 2.5),
    (30, 'coins', 300, true, 3.0)
ON CONFLICT (day_number) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 13: VARSAYILAN COİN PAKETLERİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Varsayılan coin paketleri
INSERT INTO coin_packages (name, description, coin_amount, bonus_coins, price, currency, icon, badge_text, highlight)
VALUES 
    ('Başlangıç', 'Yeni başlayanlar için', 100, 0, 9.99, 'TRY', '💰', NULL, false),
    ('Popüler', 'En çok tercih edilen', 500, 50, 39.99, 'TRY', '💎', 'En Popüler', true),
    ('Değerli', 'Daha fazla değer', 1000, 200, 69.99, 'TRY', '👑', 'En Değerli', false),
    ('Mega', 'Mega tasarruf', 2500, 750, 149.99, 'TRY', '🔥', 'En Kazançlı', false),
    ('Ultimate', 'Maksimum değer', 5000, 2000, 249.99, 'TRY', '⚡', 'Maksimum Değer', true)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- ✅ MİGRASYON TAMAMLANDI
-- ═══════════════════════════════════════════════════════════════════════════════

-- Sonuç mesajı (çalıştırıldığında gösterilmez ama log'larda görünür)
DO $$
BEGIN
    RAISE NOTICE '✅ Rift Premium Cosmetic System migration completed successfully!';
    RAISE NOTICE '📦 Tables created: cosmetics, profile_frames, banners, card_effects, name_effects, user_inventory, user_equipped_cosmetics, coin_packages, coin_transactions, store_featured, daily_rewards, user_daily_rewards, membership_history, achievement_rewards';
    RAISE NOTICE '🔒 RLS policies applied';
    RAISE NOTICE '⚡ Helper functions created: get_tier_discount, get_discounted_price, can_purchase_cosmetic, purchase_cosmetic, claim_daily_reward';
END $$;
