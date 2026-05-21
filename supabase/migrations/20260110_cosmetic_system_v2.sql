-- ═══════════════════════════════════════════════════════════════════════════════
-- 🎮 RIFT COSMETIC SYSTEM - ADDITIONAL MIGRATION
-- Version: 1.1.0
-- Date: 2026-01-10
-- 
-- Bu dosya ana migration sonrası eklenen tablolar için
-- Supabase SQL Editor'de çalıştırabilirsiniz
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 1: AVATAR EFEKTLERİ TABLOSU
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS avatar_effects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Efekt türü
    effect_type TEXT NOT NULL, -- 'aura', 'glow', 'sparkle', 'ring', 'particles'
    
    -- Renkler
    colors TEXT[] NOT NULL,
    
    -- Animasyon
    animated BOOLEAN DEFAULT false,
    animation_type TEXT, -- 'pulse', 'rotate', 'breathe', 'rainbow', 'wave'
    animation_speed TEXT DEFAULT 'medium', -- 'slow', 'medium', 'fast'
    
    -- Yoğunluk
    intensity TEXT DEFAULT 'medium', -- 'subtle', 'medium', 'strong'
    
    -- CSS/Keyframes
    css_properties JSONB,
    keyframes TEXT,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 2: UNVANLAR (TITLES) TABLOSU
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS titles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cosmetic_id UUID REFERENCES cosmetics(id) ON DELETE CASCADE,
    
    -- Kategori
    category TEXT NOT NULL, -- 'general', 'achievement', 'premium', 'special', 'event', 'fun'
    
    -- Gereksinim
    requirement TEXT,
    
    -- Görsel
    display_text TEXT,
    color TEXT,
    gradient_colors TEXT[],
    animated BOOLEAN DEFAULT false,
    icon TEXT,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 3: ROZETLER (BADGES) TABLOSU
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    name TEXT NOT NULL,
    description TEXT,
    
    -- Kategori
    category TEXT NOT NULL, -- 'staff', 'membership', 'special', 'achievement', 'event'
    
    -- Görsel
    icon TEXT NOT NULL,
    icon_url TEXT,
    color TEXT,
    gradient_colors TEXT[],
    
    -- Animasyon
    animated BOOLEAN DEFAULT false,
    glow BOOLEAN DEFAULT false,
    
    -- Erişim
    tier_required membership_tier,
    is_purchasable BOOLEAN DEFAULT false,
    coin_price INTEGER DEFAULT 0,
    
    -- Durum
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Kullanıcı badge'leri
CREATE TABLE IF NOT EXISTS user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
    
    acquired_at TIMESTAMPTZ DEFAULT now(),
    is_displayed BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    
    UNIQUE(user_id, badge_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 4: KULLANICI GÜNLERİNE EKLEMELİ KOLON
-- ═══════════════════════════════════════════════════════════════════════════════

-- Equipped cosmetics tablosuna title ekle
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_equipped_cosmetics' AND column_name = 'title_id') THEN
        ALTER TABLE user_equipped_cosmetics ADD COLUMN title_id UUID REFERENCES titles(id);
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 5: İNDEXLER
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_avatar_effects_cosmetic_id ON avatar_effects(cosmetic_id);
CREATE INDEX IF NOT EXISTS idx_titles_cosmetic_id ON titles(cosmetic_id);
CREATE INDEX IF NOT EXISTS idx_titles_category ON titles(category);
CREATE INDEX IF NOT EXISTS idx_badges_category ON badges(category);
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_displayed ON user_badges(is_displayed);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 6: RLS POLİTİKALARI
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE avatar_effects ENABLE ROW LEVEL SECURITY;
ALTER TABLE titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- Avatar effects herkese görünür
DROP POLICY IF EXISTS "Avatar effects are viewable by everyone" ON avatar_effects;
CREATE POLICY "Avatar effects are viewable by everyone" ON avatar_effects
    FOR SELECT USING (true);

-- Titles herkese görünür
DROP POLICY IF EXISTS "Titles are viewable by everyone" ON titles;
CREATE POLICY "Titles are viewable by everyone" ON titles
    FOR SELECT USING (true);

-- Badges herkese görünür
DROP POLICY IF EXISTS "Badges are viewable by everyone" ON badges;
CREATE POLICY "Badges are viewable by everyone" ON badges
    FOR SELECT USING (is_active = true);

-- User badges - kendi badge'lerini görebilir
DROP POLICY IF EXISTS "Users can view own badges" ON user_badges;
CREATE POLICY "Users can view own badges" ON user_badges
    FOR SELECT USING (auth.uid() = user_id);

-- User badges - başkalarının displayed badge'lerini görebilir
DROP POLICY IF EXISTS "Users can view displayed badges" ON user_badges;
CREATE POLICY "Users can view displayed badges" ON user_badges
    FOR SELECT USING (is_displayed = true);

DROP POLICY IF EXISTS "Users can manage own badges" ON user_badges;
CREATE POLICY "Users can manage own badges" ON user_badges
    FOR ALL USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 7: VARSAYILAN BADGE'LER
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO badges (name, description, category, icon, color, tier_required, display_order) VALUES
    -- Staff Badge'leri
    ('Kurucu', 'Rift platformunun kurucusu', 'staff', '👑', '#fbbf24', NULL, 1),
    ('Geliştirici', 'Rift geliştirici ekibi', 'staff', '⚡', '#8b5cf6', NULL, 2),
    ('Moderatör', 'Topluluk moderatörü', 'staff', '🛡️', '#3b82f6', NULL, 3),
    ('Destek Ekibi', 'Destek ekibi üyesi', 'staff', '💬', '#10b981', NULL, 4),
    
    -- Membership Badge'leri
    ('Rift+ Üye', 'Rift+ aboneliği', 'membership', '💎', '#3b82f6', 'rift_plus', 10),
    ('Rift Pro', 'Rift Pro aboneliği', 'membership', '👑', '#8b5cf6', 'rift_pro', 11),
    ('Rift Ultimate', 'Rift Ultimate aboneliği', 'membership', '🔥', '#f59e0b', 'rift_ultimate', 12),
    ('Lifetime', 'Ömür boyu üyelik', 'membership', '⭐', '#ef4444', 'rift_ultimate', 13),
    
    -- Special Badge'ler
    ('Öncü', 'İlk 100 kullanıcı', 'special', '🚀', '#fbbf24', NULL, 20),
    ('Kurucu Üye', 'İlk 10 kullanıcı', 'special', '🌟', '#ef4444', NULL, 21),
    ('Bug Hunter', 'Bug raporcusu', 'special', '🐛', '#10b981', NULL, 22),
    ('Yardımsever', 'Topluluk yardımcısı', 'special', '🤝', '#3b82f6', NULL, 23),
    ('Partner', 'Rift partneri', 'special', '🤝', '#8b5cf6', NULL, 24),
    ('Verified', 'Doğrulanmış hesap', 'special', '✓', '#22c55e', NULL, 25),
    
    -- Achievement Badge'leri
    ('Mesajcı', '1000 mesaj gönder', 'achievement', '💬', '#6b7280', NULL, 30),
    ('Hatip', '10000 mesaj gönder', 'achievement', '🎤', '#3b82f6', NULL, 31),
    ('Veteran', '1 yıllık üye', 'achievement', '🎖️', '#f59e0b', NULL, 32),
    ('Sosyal Kelebek', '50 arkadaş edin', 'achievement', '🦋', '#ec4899', NULL, 33),
    ('Sesli Kanal Ustası', '100 saat sesli kanal', 'achievement', '🎧', '#8b5cf6', NULL, 34),
    
    -- Event Badge'leri
    ('Yılbaşı 2026', '2026 yılbaşı etkinliği', 'event', '🎆', '#fbbf24', NULL, 40),
    ('Sevgililer Günü 2026', '2026 sevgililer günü', 'event', '💝', '#ec4899', NULL, 41),
    ('Yaz 2026', '2026 yaz etkinliği', 'event', '☀️', '#f97316', NULL, 42),
    ('Halloween 2026', '2026 halloween etkinliği', 'event', '🎃', '#f97316', NULL, 43)
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- ✅ EK MİGRASYON TAMAMLANDI
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
BEGIN
    RAISE NOTICE '✅ Ek migration tamamlandı!';
    RAISE NOTICE '📦 Eklenen tablolar: avatar_effects, titles, badges, user_badges';
    RAISE NOTICE '🏅 23 varsayılan badge eklendi';
END $$;
