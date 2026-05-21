-- ═══════════════════════════════════════════════════════════════════════════════
-- 🎮 RIFT COSMETIC SYSTEM - PHASE 3 MIGRATION
-- Version: 3.0.0
-- Date: 2026-01-10
-- 
-- Gelişmiş Sistemler: Fusion, Upgrade, Trading, Battle Pass, Chance Games
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 1: ENUM TİPLERİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Kozmetik seviye enum
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cosmetic_level') THEN
        CREATE TYPE cosmetic_level AS ENUM ('base', 'enhanced', 'superior', 'legendary', 'mythic');
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 2: FUSION SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Fusion tarifleri
CREATE TABLE IF NOT EXISTS cosmetic_fusion_recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    result_cosmetic_id UUID REFERENCES cosmetics(id),
    
    -- Gereksinimler
    required_cosmetics JSONB NOT NULL, -- [{cosmetic_id, quantity}]
    required_coins INTEGER DEFAULT 0,
    required_tier membership_tier,
    
    -- Başarı oranı
    success_rate DECIMAL(5,2) DEFAULT 100.00,
    fail_result TEXT DEFAULT 'refund_partial', -- 'refund_partial', 'nothing', 'random_lower'
    
    -- Limitler
    is_limited BOOLEAN DEFAULT false,
    max_crafts INTEGER,
    current_crafts INTEGER DEFAULT 0,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Fusion geçmişi
CREATE TABLE IF NOT EXISTS user_fusion_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recipe_id UUID REFERENCES cosmetic_fusion_recipes(id),
    success BOOLEAN NOT NULL,
    result_cosmetic_id UUID REFERENCES cosmetics(id),
    consumed_cosmetics JSONB,
    coins_spent INTEGER,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Fusion katalistleri
CREATE TABLE IF NOT EXISTS fusion_catalysts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    success_bonus INTEGER NOT NULL, -- %
    coin_price INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 3: UPGRADE SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- user_inventory tablosuna upgrade kolonları ekle
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_inventory' AND column_name = 'level') THEN
        ALTER TABLE user_inventory ADD COLUMN level cosmetic_level DEFAULT 'base';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_inventory' AND column_name = 'experience') THEN
        ALTER TABLE user_inventory ADD COLUMN experience INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_inventory' AND column_name = 'upgrades_applied') THEN
        ALTER TABLE user_inventory ADD COLUMN upgrades_applied JSONB DEFAULT '[]';
    END IF;
END $$;

-- Yükseltme malzemeleri
CREATE TABLE IF NOT EXISTS upgrade_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    rarity rarity_level,
    
    -- Kazanım yolları
    drop_source TEXT, -- 'daily', 'achievement', 'purchase', 'event'
    drop_rate DECIMAL(5,4),
    
    is_active BOOLEAN DEFAULT true
);

-- Kullanıcı malzemeleri
CREATE TABLE IF NOT EXISTS user_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    material_id UUID REFERENCES upgrade_materials(id),
    quantity INTEGER DEFAULT 0,
    
    UNIQUE(user_id, material_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 4: TİCARET SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Ticaret listesi
CREATE TABLE IF NOT EXISTS trade_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Satılan öğe
    inventory_item_id UUID REFERENCES user_inventory(id),
    
    -- Fiyat
    price_coins INTEGER,
    price_type TEXT DEFAULT 'coins', -- 'coins', 'trade_only'
    
    -- Takas
    accepts_trade BOOLEAN DEFAULT false,
    wanted_cosmetic_types TEXT[],
    wanted_rarities rarity_level[],
    
    -- Durum
    status TEXT DEFAULT 'active', -- 'active', 'sold', 'cancelled', 'expired'
    
    -- Süre
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    sold_at TIMESTAMPTZ,
    buyer_id UUID REFERENCES auth.users(id)
);

-- Ticaret teklifleri
CREATE TABLE IF NOT EXISTS trade_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID REFERENCES trade_listings(id) ON DELETE CASCADE,
    offerer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Teklif içeriği
    offered_coins INTEGER DEFAULT 0,
    offered_items UUID[], -- inventory_item_id'ler
    
    -- Durum
    status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'rejected', 'withdrawn'
    
    created_at TIMESTAMPTZ DEFAULT now(),
    responded_at TIMESTAMPTZ
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 5: SEZON VE BATTLE PASS
-- ═══════════════════════════════════════════════════════════════════════════════

-- Sezonlar
CREATE TABLE IF NOT EXISTS seasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    theme TEXT,
    
    -- Tarihler
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    
    -- Battle Pass
    has_battle_pass BOOLEAN DEFAULT true,
    free_track_rewards JSONB,
    premium_track_rewards JSONB,
    premium_pass_price INTEGER DEFAULT 500,
    
    -- Özel kozmetikler
    exclusive_cosmetics UUID[],
    
    -- Tema renkleri
    primary_color TEXT,
    secondary_color TEXT,
    accent_color TEXT,
    
    -- Max seviye
    max_level INTEGER DEFAULT 100,
    exp_per_level INTEGER DEFAULT 1000,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Kullanıcı sezon ilerlemesi
CREATE TABLE IF NOT EXISTS user_season_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    season_id UUID REFERENCES seasons(id) ON DELETE CASCADE,
    
    -- İlerleme
    current_level INTEGER DEFAULT 1,
    current_exp INTEGER DEFAULT 0,
    
    -- Battle Pass
    has_premium_pass BOOLEAN DEFAULT false,
    claimed_free_rewards INTEGER[] DEFAULT '{}',
    claimed_premium_rewards INTEGER[] DEFAULT '{}',
    
    UNIQUE(user_id, season_id)
);

-- Sezon görevleri
CREATE TABLE IF NOT EXISTS season_missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_id UUID REFERENCES seasons(id) ON DELETE CASCADE,
    
    name TEXT NOT NULL,
    description TEXT,
    
    -- Gereksinim
    requirement_type TEXT, -- 'messages', 'reactions', 'voice_minutes', 'logins', 'cosmetic_equip'
    requirement_value INTEGER,
    
    -- Ödül
    exp_reward INTEGER DEFAULT 100,
    coin_reward INTEGER DEFAULT 0,
    cosmetic_reward_id UUID REFERENCES cosmetics(id),
    
    -- Sıklık
    reset_type TEXT DEFAULT 'once', -- 'daily', 'weekly', 'once'
    
    is_active BOOLEAN DEFAULT true
);

-- Kullanıcı görev ilerlemesi
CREATE TABLE IF NOT EXISTS user_mission_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    mission_id UUID REFERENCES season_missions(id) ON DELETE CASCADE,
    
    current_progress INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    
    -- Reset takibi
    last_reset TIMESTAMPTZ,
    
    UNIQUE(user_id, mission_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 6: MYSTERY BOX SİSTEMİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- Mystery box türleri
CREATE TABLE IF NOT EXISTS mystery_boxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    rarity rarity_level,
    
    -- Görsel
    preview_image TEXT,
    open_animation TEXT,
    
    -- Fiyat
    coin_price INTEGER,
    real_price DECIMAL(10,2),
    
    -- İçerik havuzu
    loot_table JSONB NOT NULL, -- [{cosmetic_id, weight, guaranteed}]
    guaranteed_rarity rarity_level,
    
    -- Limitler
    is_limited BOOLEAN DEFAULT false,
    max_purchases INTEGER,
    purchase_limit_per_user INTEGER,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Kullanıcı mystery box geçmişi
CREATE TABLE IF NOT EXISTS user_mystery_box_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    box_id UUID REFERENCES mystery_boxes(id),
    
    result_cosmetic_id UUID REFERENCES cosmetics(id),
    result_rarity rarity_level,
    
    coins_spent INTEGER,
    
    opened_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 7: WHEEL OF FORTUNE
-- ═══════════════════════════════════════════════════════════════════════════════

-- Çark ödülleri
CREATE TABLE IF NOT EXISTS wheel_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    
    -- Ödül
    reward_type TEXT NOT NULL, -- 'coins', 'cosmetic', 'mystery_box', 'nothing', 'jackpot'
    reward_value INTEGER,
    reward_cosmetic_id UUID REFERENCES cosmetics(id),
    reward_box_id UUID REFERENCES mystery_boxes(id),
    
    -- Olasılık
    weight INTEGER NOT NULL,
    
    -- Görsel
    segment_color TEXT,
    icon TEXT,
    
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true
);

-- Kullanıcı çark durumu
CREATE TABLE IF NOT EXISTS user_wheel_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    free_spins_remaining INTEGER DEFAULT 1,
    last_free_spin TIMESTAMPTZ,
    total_spins INTEGER DEFAULT 0,
    
    -- Jackpot tracking
    jackpot_progress INTEGER DEFAULT 0,
    
    UNIQUE(user_id)
);

-- Çark geçmişi
CREATE TABLE IF NOT EXISTS user_wheel_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    reward_id UUID REFERENCES wheel_rewards(id),
    
    result_type TEXT,
    result_value INTEGER,
    
    spun_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 8: SOSYAL ÖZELLİKLER
-- ═══════════════════════════════════════════════════════════════════════════════

-- Kozmetik beğenileri
CREATE TABLE IF NOT EXISTS cosmetic_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(user_id, cosmetic_id)
);

-- Outfit beğenileri
CREATE TABLE IF NOT EXISTS outfit_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    liker_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    target_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(liker_id, target_user_id)
);

-- Kozmetik yorumları
CREATE TABLE IF NOT EXISTS cosmetic_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(user_id, cosmetic_id)
);

-- Kayıtlı outfitler
CREATE TABLE IF NOT EXISTS user_outfits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    
    -- Kozmetik kombinasyonu
    frame_id UUID REFERENCES cosmetics(id),
    banner_id UUID REFERENCES cosmetics(id),
    avatar_effect_id UUID REFERENCES cosmetics(id),
    name_effect_id UUID REFERENCES cosmetics(id),
    card_effect_id UUID REFERENCES cosmetics(id),
    title_id UUID REFERENCES titles(id),
    
    -- Paylaşım
    is_public BOOLEAN DEFAULT false,
    likes_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Kozmetik hediye
CREATE TABLE IF NOT EXISTS cosmetic_gifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Hediye detayları
    message TEXT,
    is_anonymous BOOLEAN DEFAULT false,
    
    -- Ödeme
    coins_spent INTEGER NOT NULL,
    
    -- Durum
    status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
    
    created_at TIMESTAMPTZ DEFAULT now(),
    responded_at TIMESTAMPTZ
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 9: LEADERBOARD
-- ═══════════════════════════════════════════════════════════════════════════════

-- Liderlik tablosu kategorileri
CREATE TABLE IF NOT EXISTS leaderboard_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    
    -- Sıralama kriteri
    ranking_field TEXT NOT NULL,
    ranking_order TEXT DEFAULT 'desc',
    
    -- Ödüller
    rewards JSONB,
    
    -- Sıfırlama
    reset_period TEXT, -- 'daily', 'weekly', 'monthly', 'seasonal', 'never'
    last_reset TIMESTAMPTZ,
    
    is_active BOOLEAN DEFAULT true
);

-- Liderlik tablosu kayıtları
CREATE TABLE IF NOT EXISTS leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES leaderboard_categories(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    score INTEGER NOT NULL,
    rank INTEGER,
    
    -- Değişim takibi
    previous_rank INTEGER,
    rank_change INTEGER,
    
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(category_id, user_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 10: ETKİNLİKLER
-- ═══════════════════════════════════════════════════════════════════════════════

-- Etkinlikler
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    
    -- Tarihler
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    
    -- Tür
    event_type TEXT, -- 'sale', 'double_coins', 'exclusive_drop', 'community_goal', 'contest'
    
    -- Konfigürasyon
    config JSONB,
    
    -- Görsel
    banner_image TEXT,
    theme_colors JSONB,
    
    -- Ödüller
    participation_rewards JSONB,
    completion_rewards JSONB,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Etkinlik katılımı
CREATE TABLE IF NOT EXISTS event_participation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    
    progress JSONB,
    completed BOOLEAN DEFAULT false,
    rewards_claimed BOOLEAN DEFAULT false,
    
    joined_at TIMESTAMPTZ DEFAULT now(),
    completed_at TIMESTAMPTZ,
    
    UNIQUE(user_id, event_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 11: PROFİL MÜZİK
-- ═══════════════════════════════════════════════════════════════════════════════

-- Profil müzikleri
CREATE TABLE IF NOT EXISTS profile_music (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    artist TEXT,
    
    -- Audio
    audio_url TEXT NOT NULL,
    duration_seconds INTEGER,
    preview_start_seconds INTEGER DEFAULT 0,
    
    -- Kategori
    genre TEXT,
    mood TEXT,
    
    -- Erişim
    required_tier membership_tier,
    coin_price INTEGER DEFAULT 0,
    
    is_active BOOLEAN DEFAULT true
);

-- user_equipped_cosmetics'e müzik ekle
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_equipped_cosmetics' AND column_name = 'profile_music_id') THEN
        ALTER TABLE user_equipped_cosmetics ADD COLUMN profile_music_id UUID REFERENCES profile_music(id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_equipped_cosmetics' AND column_name = 'music_volume') THEN
        ALTER TABLE user_equipped_cosmetics ADD COLUMN music_volume INTEGER DEFAULT 50;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_equipped_cosmetics' AND column_name = 'music_autoplay') THEN
        ALTER TABLE user_equipped_cosmetics ADD COLUMN music_autoplay BOOLEAN DEFAULT false;
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 12: İNDEXLER
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_fusion_history_user ON user_fusion_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_materials_user ON user_materials(user_id);
CREATE INDEX IF NOT EXISTS idx_trade_listings_seller ON trade_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_trade_listings_status ON trade_listings(status);
CREATE INDEX IF NOT EXISTS idx_trade_offers_listing ON trade_offers(listing_id);
CREATE INDEX IF NOT EXISTS idx_season_progress_user ON user_season_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_mission_progress_user ON user_mission_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_mystery_box_history_user ON user_mystery_box_history(user_id);
CREATE INDEX IF NOT EXISTS idx_wheel_history_user ON user_wheel_history(user_id);
CREATE INDEX IF NOT EXISTS idx_cosmetic_likes_cosmetic ON cosmetic_likes(cosmetic_id);
CREATE INDEX IF NOT EXISTS idx_user_outfits_public ON user_outfits(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_cosmetic_gifts_recipient ON cosmetic_gifts(recipient_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_entries_category ON leaderboard_entries(category_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_entries_rank ON leaderboard_entries(rank);
CREATE INDEX IF NOT EXISTS idx_event_participation_user ON event_participation(user_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 13: RLS POLİTİKALARI
-- ═══════════════════════════════════════════════════════════════════════════════

-- Fusion recipes - herkes görebilir
ALTER TABLE cosmetic_fusion_recipes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Fusion recipes are viewable by everyone" ON cosmetic_fusion_recipes;
CREATE POLICY "Fusion recipes are viewable by everyone" ON cosmetic_fusion_recipes
    FOR SELECT USING (is_active = true);

-- User fusion history - kendi geçmişini görebilir
ALTER TABLE user_fusion_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view own fusion history" ON user_fusion_history;
CREATE POLICY "Users can view own fusion history" ON user_fusion_history
    FOR SELECT USING (auth.uid() = user_id);

-- User materials - kendi malzemelerini yönetebilir
ALTER TABLE user_materials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own materials" ON user_materials;
CREATE POLICY "Users can manage own materials" ON user_materials
    FOR ALL USING (auth.uid() = user_id);

-- Trade listings - aktifler herkese görünür
ALTER TABLE trade_listings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Active listings visible to all" ON trade_listings;
CREATE POLICY "Active listings visible to all" ON trade_listings
    FOR SELECT USING (status = 'active' OR seller_id = auth.uid());

DROP POLICY IF EXISTS "Users can manage own listings" ON trade_listings;
CREATE POLICY "Users can manage own listings" ON trade_listings
    FOR ALL USING (auth.uid() = seller_id);

-- Seasons - herkes görebilir
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Seasons are viewable by everyone" ON seasons;
CREATE POLICY "Seasons are viewable by everyone" ON seasons
    FOR SELECT USING (is_active = true);

-- User season progress
ALTER TABLE user_season_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own season progress" ON user_season_progress;
CREATE POLICY "Users can manage own season progress" ON user_season_progress
    FOR ALL USING (auth.uid() = user_id);

-- Mystery boxes - herkes görebilir
ALTER TABLE mystery_boxes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Mystery boxes viewable by everyone" ON mystery_boxes;
CREATE POLICY "Mystery boxes viewable by everyone" ON mystery_boxes
    FOR SELECT USING (is_active = true);

-- Wheel rewards - herkes görebilir
ALTER TABLE wheel_rewards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Wheel rewards viewable by everyone" ON wheel_rewards;
CREATE POLICY "Wheel rewards viewable by everyone" ON wheel_rewards
    FOR SELECT USING (is_active = true);

-- User wheel status
ALTER TABLE user_wheel_status ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own wheel status" ON user_wheel_status;
CREATE POLICY "Users can manage own wheel status" ON user_wheel_status
    FOR ALL USING (auth.uid() = user_id);

-- Cosmetic likes
ALTER TABLE cosmetic_likes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Cosmetic likes viewable by everyone" ON cosmetic_likes;
CREATE POLICY "Cosmetic likes viewable by everyone" ON cosmetic_likes
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage own likes" ON cosmetic_likes;
CREATE POLICY "Users can manage own likes" ON cosmetic_likes
    FOR ALL USING (auth.uid() = user_id);

-- User outfits
ALTER TABLE user_outfits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public outfits viewable by everyone" ON user_outfits;
CREATE POLICY "Public outfits viewable by everyone" ON user_outfits
    FOR SELECT USING (is_public = true OR user_id = auth.uid());

DROP POLICY IF EXISTS "Users can manage own outfits" ON user_outfits;
CREATE POLICY "Users can manage own outfits" ON user_outfits
    FOR ALL USING (auth.uid() = user_id);

-- Cosmetic gifts
ALTER TABLE cosmetic_gifts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view gifts they sent or received" ON cosmetic_gifts;
CREATE POLICY "Users can view gifts they sent or received" ON cosmetic_gifts
    FOR SELECT USING (sender_id = auth.uid() OR recipient_id = auth.uid());

-- Leaderboard entries
ALTER TABLE leaderboard_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leaderboard entries viewable by everyone" ON leaderboard_entries;
CREATE POLICY "Leaderboard entries viewable by everyone" ON leaderboard_entries
    FOR SELECT USING (true);

-- Events
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Active events viewable by everyone" ON events;
CREATE POLICY "Active events viewable by everyone" ON events
    FOR SELECT USING (is_active = true);

-- Event participation
ALTER TABLE event_participation ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own event participation" ON event_participation;
CREATE POLICY "Users can manage own event participation" ON event_participation
    FOR ALL USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 14: VARSAYILAN VERİLER
-- ═══════════════════════════════════════════════════════════════════════════════

-- Fusion katalistleri
INSERT INTO fusion_catalysts (name, description, icon, success_bonus, coin_price) VALUES
    ('Şans Tılsımı', 'Birleştirme başarı şansını %10 artırır', '🍀', 10, 50),
    ('Usta Özü', 'Birleştirme başarı şansını %25 artırır', '✨', 25, 150),
    ('Garanti Mührü', 'Birleştirmeyi %100 başarılı yapar', '🔮', 100, 500)
ON CONFLICT DO NOTHING;

-- Upgrade malzemeleri
INSERT INTO upgrade_materials (name, description, icon, rarity, drop_source) VALUES
    ('Parıltı Tozu', 'Temel yükseltme malzemesi', '✨', 'common', 'daily'),
    ('Enerji Kristali', 'Orta seviye yükseltme malzemesi', '💎', 'rare', 'achievement'),
    ('Kozmik Öz', 'Nadir yükseltme malzemesi', '🌟', 'epic', 'event'),
    ('Efsane Parçası', 'Efsanevi yükseltme malzemesi', '👑', 'legendary', 'mystery_box'),
    ('Mitik Cevher', 'En nadir yükseltme malzemesi', '🔥', 'mythic', 'milestone')
ON CONFLICT DO NOTHING;

-- Liderlik tablosu kategorileri
INSERT INTO leaderboard_categories (slug, name, description, icon, ranking_field, reset_period) VALUES
    ('achievement-points', 'Başarım Puanları', 'En yüksek başarım puanına sahip kullanıcılar', 'Trophy', 'achievement_points', 'never'),
    ('cosmetic-collector', 'Kozmetik Koleksiyoncusu', 'En fazla kozmetiğe sahip kullanıcılar', 'Package', 'cosmetic_count', 'never'),
    ('rarity-hunter', 'Nadirlik Avcısı', 'En yüksek nadirlik skoruna sahip kullanıcılar', 'Gem', 'rarity_score', 'never'),
    ('fashion-icon', 'Moda İkonu', 'En çok beğenilen outfit kombinasyonları', 'Sparkles', 'outfit_likes', 'monthly'),
    ('generous-gifter', 'Cömert Hediyeci', 'En çok hediye gönderen kullanıcılar', 'Gift', 'gifts_sent', 'monthly'),
    ('season-champion', 'Sezon Şampiyonu', 'Bu sezon en yüksek seviyeye ulaşan kullanıcılar', 'Award', 'season_level', 'seasonal')
ON CONFLICT DO NOTHING;

-- Wheel rewards
INSERT INTO wheel_rewards (name, reward_type, reward_value, weight, segment_color, icon, display_order) VALUES
    ('5 Coin', 'coins', 5, 30, '#6b7280', '🪙', 1),
    ('10 Coin', 'coins', 10, 25, '#22c55e', '🪙', 2),
    ('25 Coin', 'coins', 25, 15, '#3b82f6', '🪙', 3),
    ('50 Coin', 'coins', 50, 10, '#8b5cf6', '🪙', 4),
    ('100 Coin', 'coins', 100, 5, '#f59e0b', '🪙', 5),
    ('Boş', 'nothing', 0, 10, '#1f2937', '❌', 6),
    ('Tekrar Çevir', 'free_spin', 1, 4, '#ec4899', '🔄', 7),
    ('JACKPOT!', 'jackpot', 1000, 1, '#ef4444', '🎰', 8)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- ✅ FAZ 3 MİGRASYONU TAMAMLANDI
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
BEGIN
    RAISE NOTICE '✅ Faz 3 migration tamamlandı!';
    RAISE NOTICE '📦 Eklenen sistemler:';
    RAISE NOTICE '   - Fusion System (3 tablo)';
    RAISE NOTICE '   - Upgrade System (2 tablo + kolon)';
    RAISE NOTICE '   - Trading System (2 tablo)';
    RAISE NOTICE '   - Season/Battle Pass (4 tablo)';
    RAISE NOTICE '   - Mystery Box (2 tablo)';
    RAISE NOTICE '   - Wheel of Fortune (3 tablo)';
    RAISE NOTICE '   - Social Features (5 tablo)';
    RAISE NOTICE '   - Leaderboards (2 tablo)';
    RAISE NOTICE '   - Events (2 tablo)';
    RAISE NOTICE '   - Profile Music (1 tablo)';
END $$;
