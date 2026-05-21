-- ═══════════════════════════════════════════════════════════════════════════════
-- 🔍 RIFT SUPABASE DİAGNOSTİK v3
-- Tüm sonuçları tek bir sonuç setinde birleştiren versiyon
-- ═══════════════════════════════════════════════════════════════════════════════

SELECT * FROM (

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 1: TÜM PUBLIC TABLOLAR
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '01_TABLOLAR' as bolum,
    tablename as bilgi1,
    '' as bilgi2,
    '' as bilgi3
FROM pg_tables 
WHERE schemaname = 'public'

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 2: KRİTİK TABLO VARLIK KONTROLÜ
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '02_KRITIK_KONTROL' as bolum,
    tablo_adi as bilgi1,
    CASE WHEN EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tablo_adi) 
         THEN 'VAR' ELSE 'YOK' END as bilgi2,
    '' as bilgi3
FROM (VALUES 
    ('profiles'),
    ('cosmetics'),
    ('user_inventory'),
    ('user_equipped_cosmetics'),
    ('seasons'),
    ('user_season_progress'),
    ('mystery_boxes'),
    ('wheel_rewards'),
    ('fusion_catalysts'),
    ('cosmetic_fusion_recipes'),
    ('trade_listings'),
    ('dm_channels'),
    ('dm_participants'),
    ('friendships'),
    ('messages'),
    ('servers'),
    ('channels'),
    ('server_members'),
    ('leaderboard_categories'),
    ('upgrade_materials')
) AS t(tablo_adi)

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 3: RLS DURUMU
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '03_RLS_DURUM' as bolum,
    c.relname as bilgi1,
    CASE WHEN c.relrowsecurity THEN 'RLS_ACIK' ELSE 'RLS_KAPALI' END as bilgi2,
    '' as bilgi3
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' 
AND c.relkind = 'r'

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 4: KOLON SAYILARI
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '04_KOLON_SAYISI' as bolum,
    table_name as bilgi1,
    COUNT(*)::text as bilgi2,
    '' as bilgi3
FROM information_schema.columns
WHERE table_schema = 'public'
GROUP BY table_name

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 5: RLS POLİTİKALARI
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '05_RLS_POLICY' as bolum,
    tablename as bilgi1,
    policyname as bilgi2,
    cmd as bilgi3
FROM pg_policies 
WHERE schemaname = 'public'

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 6: STORAGE BUCKET'LARI
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '06_STORAGE' as bolum,
    name as bilgi1,
    CASE WHEN public THEN 'PUBLIC' ELSE 'PRIVATE' END as bilgi2,
    '' as bilgi3
FROM storage.buckets

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 7: REALTIME TABLOLARI
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '07_REALTIME' as bolum,
    tablename as bilgi1,
    '' as bilgi2,
    '' as bilgi3
FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 8: ENUM TİPLERİ
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '08_ENUMS' as bolum,
    t.typname as bilgi1,
    string_agg(e.enumlabel, ', ' ORDER BY e.enumsortorder) as bilgi2,
    '' as bilgi3
FROM pg_type t
JOIN pg_enum e ON t.oid = e.enumtypid
JOIN pg_namespace n ON t.typnamespace = n.oid
WHERE n.nspname = 'public'
GROUP BY t.typname

UNION ALL

-- ─────────────────────────────────────────────────────────────────────────────
-- BÖLÜM 9: RPC FONKSİYONLARI
-- ─────────────────────────────────────────────────────────────────────────────
SELECT 
    '09_FUNCTIONS' as bolum,
    routine_name as bilgi1,
    data_type as bilgi2,
    '' as bilgi3
FROM information_schema.routines
WHERE routine_schema = 'public'
AND routine_type = 'FUNCTION'

) AS full_diagnostic
ORDER BY bolum, bilgi1;

-- ═══════════════════════════════════════════════════════════════════════════════
-- ✅ DİAGNOSTİK TAMAMLANDI - TÜM SONUÇLAR TEK TABLODA
-- ═══════════════════════════════════════════════════════════════════════════════
