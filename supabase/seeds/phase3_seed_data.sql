-- ═══════════════════════════════════════════════════════════════════════════════
-- 🌱 PHASE 3 SEED DATA
-- Mystery Boxes, Wheel Rewards, Fusion Recipes, Season Data
-- ═══════════════════════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 1: MYSTERY BOXES
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO mystery_boxes (name, description, icon, rarity, open_animation, coin_price, is_limited, is_active, loot_table, guaranteed_rarity)
VALUES 
    ('Temel Kutu', 'Yaygın ve nadir değil kozmetikler içerir', '📦', 'common', 'box-open-basic', 50, false, true,
     '[{"cosmetic_id": "random-common", "weight": 70}, {"cosmetic_id": "random-uncommon", "weight": 25}, {"cosmetic_id": "random-rare", "weight": 5}]'::jsonb,
     NULL),
    
    ('Nadir Kutu', 'En az nadir kozmetik garantili', '🎁', 'rare', 'box-open-rare', 150, false, true,
     '[{"cosmetic_id": "random-rare", "weight": 60}, {"cosmetic_id": "random-epic", "weight": 30}, {"cosmetic_id": "random-legendary", "weight": 10}]'::jsonb,
     'rare'),
    
    ('Epik Kutu', 'En az epik kozmetik garantili', '✨', 'epic', 'box-open-epic', 350, false, true,
     '[{"cosmetic_id": "random-epic", "weight": 60}, {"cosmetic_id": "random-legendary", "weight": 30}, {"cosmetic_id": "random-mythic", "weight": 10}]'::jsonb,
     'epic'),
    
    ('Efsanevi Kutu', 'En az efsanevi kozmetik garantili!', '👑', 'legendary', 'box-open-legendary', 750, true, true,
     '[{"cosmetic_id": "random-legendary", "weight": 70}, {"cosmetic_id": "random-mythic", "weight": 25}, {"cosmetic_id": "random-exclusive", "weight": 5}]'::jsonb,
     'legendary'),
    
    ('Kış Sezonu Kutusu', 'Özel kış temalı kozmetikler', '❄️', 'epic', 'box-open-winter', 400, true, true,
     '[{"cosmetic_id": "frame-ice-static", "weight": 30}, {"cosmetic_id": "frame-snowflake", "weight": 30}, {"cosmetic_id": "banner-winter", "weight": 25}, {"cosmetic_id": "effect-frost", "weight": 15}]'::jsonb,
     'rare');

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 2: WHEEL REWARDS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO wheel_rewards (name, reward_type, reward_value, weight, segment_color, icon, display_order, is_active)
VALUES
    ('5 Coin', 'coins', 5, 30, '#6b7280', '🪙', 0, true),
    ('10 Coin', 'coins', 10, 25, '#22c55e', '🪙', 1, true),
    ('25 Coin', 'coins', 25, 15, '#3b82f6', '🪙', 2, true),
    ('50 Coin', 'coins', 50, 10, '#8b5cf6', '🪙', 3, true),
    ('100 Coin', 'coins', 100, 5, '#f59e0b', '🪙', 4, true),
    ('Boş', 'nothing', NULL, 10, '#1f2937', '❌', 5, true),
    ('Tekrar Çevir', 'free_spin', 1, 4, '#ec4899', '🔄', 6, true),
    ('JACKPOT!', 'jackpot', 1000, 1, '#ef4444', '🎰', 7, true);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 3: FUSION CATALYSTS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO fusion_catalysts (name, description, icon, success_bonus, coin_price, is_active)
VALUES
    ('Şans Tılsımı', 'Birleştirme başarı şansını %10 artırır', '🍀', 10, 50, true),
    ('Usta Özü', 'Birleştirme başarı şansını %25 artırır', '✨', 25, 150, true),
    ('Garanti Mührü', 'Birleştirmeyi %100 başarılı yapar', '🔮', 100, 500, true);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 4: FUSION RECIPES
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO cosmetic_fusion_recipes (name, description, required_cosmetics, required_coins, required_tier, success_rate, fail_result, is_limited, max_crafts, current_crafts, is_active)
VALUES
    ('Üç Parçanın Birliği', '3 yaygın çerçeveyi nadir değil çerçeveye dönüştür',
     '[{"cosmetic_id": "any-common-frame", "quantity": 3}]'::jsonb,
     50, NULL, 100, 'refund_partial', false, NULL, 0, true),
    
    ('Nadir Birleşim', '3 nadir değil çerçeveyi nadir çerçeveye dönüştür',
     '[{"cosmetic_id": "any-uncommon-frame", "quantity": 3}]'::jsonb,
     150, NULL, 90, 'refund_partial', false, NULL, 0, true),
    
    ('Epik Dönüşüm', '3 nadir çerçeveyi epik çerçeveye dönüştür',
     '[{"cosmetic_id": "any-rare-frame", "quantity": 3}]'::jsonb,
     300, 'rift_plus', 75, 'random_lower', false, NULL, 0, true),
    
    ('Efsanevi Yaratım', '3 epik çerçeveyi efsanevi çerçeveye dönüştür',
     '[{"cosmetic_id": "any-epic-frame", "quantity": 3}]'::jsonb,
     500, 'rift_pro', 50, 'random_lower', false, NULL, 0, true),
    
    ('Anka Doğuşu', 'Ateş ve altın çerçevelerini birleştirerek Anka Çerçevesi yarat',
     '[{"cosmetic_id": "frame-fire-epic", "quantity": 1}, {"cosmetic_id": "frame-gold-epic", "quantity": 1}, {"cosmetic_id": "any-legendary-frame", "quantity": 1}]'::jsonb,
     1000, 'rift_ultimate', 60, 'random_lower', true, 100, 0, true);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 5: SEASON 1 DATA
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO seasons (name, theme, start_date, end_date, has_battle_pass, max_level, exp_per_level, premium_pass_price, primary_color, secondary_color, accent_color, is_active, free_track_rewards, premium_track_rewards)
VALUES
    ('Kış Harikalar Diyarı', 'winter', 
     '2026-01-01 00:00:00+00', '2026-03-31 23:59:59+00',
     true, 50, 1000, 500,
     '#67e8f9', '#a5f3fc', '#ffffff', true,
     -- Free Track Rewards
     '[
       {"level": 1, "type": "coins", "value": 25, "name": "25 Coin", "icon": "🪙"},
       {"level": 5, "type": "cosmetic", "cosmetic_id": "frame-snowflake-basic", "name": "Kar Tanesi Çerçeve", "icon": "❄️"},
       {"level": 10, "type": "coins", "value": 50, "name": "50 Coin", "icon": "🪙"},
       {"level": 15, "type": "material", "material_id": "sparkle-dust", "quantity": 20, "name": "Parıltı Tozu x20", "icon": "✨"},
       {"level": 20, "type": "cosmetic", "cosmetic_id": "banner-winter-free", "name": "Kış Manzarası Banner", "icon": "🏔️"},
       {"level": 25, "type": "coins", "value": 100, "name": "100 Coin", "icon": "🪙"},
       {"level": 30, "type": "mystery_box", "box_id": "box-common", "name": "Temel Kutu", "icon": "📦"},
       {"level": 35, "type": "material", "material_id": "energy-crystal", "quantity": 5, "name": "Enerji Kristali x5", "icon": "💎"},
       {"level": 40, "type": "coins", "value": 150, "name": "150 Coin", "icon": "🪙"},
       {"level": 45, "type": "cosmetic", "cosmetic_id": "effect-frost-trail", "name": "Buz İzi Efekti", "icon": "🧊"},
       {"level": 50, "type": "title", "title_id": "title-winter-survivor", "name": "Kış Kahramanı Unvanı", "icon": "🏆"}
     ]'::jsonb,
     -- Premium Track Rewards
     '[
       {"level": 1, "type": "coins", "value": 100, "name": "100 Coin", "icon": "🪙"},
       {"level": 3, "type": "cosmetic", "cosmetic_id": "bubble-ice", "name": "Buz Sohbet Balonu", "icon": "💬"},
       {"level": 5, "type": "cosmetic", "cosmetic_id": "frame-ice-animated", "name": "Animasyonlu Buz Çerçeve", "icon": "❄️"},
       {"level": 10, "type": "cosmetic", "cosmetic_id": "effect-snowfall", "name": "Kar Yağışı Efekti", "icon": "🌨️"},
       {"level": 15, "type": "mystery_box", "box_id": "box-rare", "name": "Nadir Kutu", "icon": "🎁"},
       {"level": 20, "type": "cosmetic", "cosmetic_id": "frame-aurora-legendary", "name": "Aurora Çerçeve", "icon": "✨"},
       {"level": 25, "type": "mystery_box", "box_id": "box-epic", "name": "Epik Kutu", "icon": "✨"},
       {"level": 30, "type": "cosmetic", "cosmetic_id": "avatar-effect-frost-aura", "name": "Buz Aurası", "icon": "❄️"},
       {"level": 35, "type": "mystery_box", "box_id": "box-legendary", "name": "Efsanevi Kutu", "icon": "👑"},
       {"level": 40, "type": "cosmetic", "cosmetic_id": "frame-blizzard-mythic", "name": "Kar Fırtınası Çerçeve", "icon": "🌪️"},
       {"level": 45, "type": "badge", "badge_id": "badge-winter-master", "name": "Kış Ustası Rozeti", "icon": "🏅"},
       {"level": 50, "type": "cosmetic", "cosmetic_id": "frame-ice-queen-exclusive", "name": "Buz Kraliçesi Çerçeve", "icon": "👸"}
     ]'::jsonb);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 6: LEADERBOARD CATEGORIES
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO leaderboard_categories (slug, name, description, icon, ranking_field, ranking_order, reset_period, is_active)
VALUES
    ('cosmetic-collectors', 'Kozmetik Koleksiyoncuları', 'En çok kozmetik sahibi oyuncular', '🎨', 'cosmetic_count', 'desc', 'never', true),
    ('coin-kings', 'Coin Kralları', 'En çok coin kazanan oyuncular', '🪙', 'total_coins_earned', 'desc', 'monthly', true),
    ('trade-masters', 'Ticaret Ustaları', 'En çok başarılı takas yapan oyuncular', '🤝', 'successful_trades', 'desc', 'weekly', true),
    ('battle-pass-legends', 'Battle Pass Efsaneleri', 'En yüksek sezon seviyesine ulaşanlar', '⚔️', 'season_level', 'desc', 'seasonal', true);

-- ═══════════════════════════════════════════════════════════════════════════════
-- BÖLÜM 7: UPGRADE MATERIALS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO upgrade_materials (name, description, icon, rarity, drop_source, drop_rate, is_active)
VALUES
    ('Parıltı Tozu', 'Yaygın yükseltme malzemesi', '✨', 'common', 'daily', 0.50, true),
    ('Enerji Kristali', 'Nadir yükseltme malzemesi', '💎', 'rare', 'achievement', 0.20, true),
    ('Kozmik Öz', 'Epik yükseltme malzemesi', '🌟', 'epic', 'purchase', 0.10, true),
    ('Efsane Parçası', 'Efsanevi yükseltme malzemesi', '👑', 'legendary', 'event', 0.05, true),
    ('Boşluk Parçası', 'Mistik yükseltme malzemesi', '🔮', 'mythic', 'event', 0.02, true);

-- ═══════════════════════════════════════════════════════════════════════════════
-- ✅ SEED DATA COMPLETE
-- UUID'ler otomatik olarak gen_random_uuid() ile oluşturulur
-- ═══════════════════════════════════════════════════════════════════════════════
