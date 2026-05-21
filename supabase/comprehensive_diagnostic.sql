-- =============================================================
-- RIFT SUPABASE COMPREHENSIVE DIAGNOSTIC CHECK
-- =============================================================
-- Bu scripti Supabase SQL Editor'da çalıştır ve çıktıyı paylaş
-- =============================================================

-- 1. TABLO VARLIK KONTROLÜ
-- =============================================================
SELECT '=== 1. TABLO VARLIK KONTROLÜ ===' AS section;

SELECT 
    table_name,
    CASE WHEN table_name IS NOT NULL THEN '✅ MEVCUT' ELSE '❌ YOK' END AS durum
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'profiles',
    'servers',
    'channels',
    'messages',
    'server_members',
    'friendships',
    'dm_channels',
    'dm_participants',
    'cosmetic_items',
    'user_cosmetics',
    'invites',
    'webhooks',
    'audit_logs',
    'reports',
    'banned_users'
)
ORDER BY table_name;

-- 2. DM SİSTEMİ TABLO DETAYLARI
-- =============================================================
SELECT '=== 2. DM SİSTEMİ TABLO DETAYLARI ===' AS section;

-- dm_channels tablosu var mı ve kolonları neler?
SELECT 
    'dm_channels' AS tablo,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'dm_channels'
ORDER BY ordinal_position;

-- dm_participants tablosu var mı ve kolonları neler?
SELECT 
    'dm_participants' AS tablo,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'dm_participants'
ORDER BY ordinal_position;

-- 3. FOREIGN KEY İLİŞKİLERİ
-- =============================================================
SELECT '=== 3. FOREIGN KEY İLİŞKİLERİ ===' AS section;

SELECT 
    tc.table_name AS tablo,
    kcu.column_name AS kolon,
    ccu.table_name AS referans_tablo,
    ccu.column_name AS referans_kolon
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_schema = 'public'
AND tc.table_name IN ('dm_channels', 'dm_participants', 'friendships', 'messages')
ORDER BY tc.table_name;

-- 4. RLS (ROW LEVEL SECURITY) DURUMU
-- =============================================================
SELECT '=== 4. RLS DURUMU ===' AS section;

SELECT 
    tablename AS tablo,
    CASE WHEN rowsecurity THEN '✅ RLS AÇIK' ELSE '❌ RLS KAPALI' END AS rls_durumu
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
    'profiles',
    'servers',
    'channels',
    'messages',
    'server_members',
    'friendships',
    'dm_channels',
    'dm_participants'
)
ORDER BY tablename;

-- 5. RLS POLİCY'LER (DM Tabloları için)
-- =============================================================
SELECT '=== 5. RLS POLİCY''LER ===' AS section;

SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('dm_channels', 'dm_participants', 'friendships', 'profiles')
ORDER BY tablename, policyname;

-- 6. MEVCuT VERİ SAYILARI
-- =============================================================
SELECT '=== 6. MEVCUT VERİ SAYILARI ===' AS section;

SELECT 'profiles' AS tablo, COUNT(*) AS kayit_sayisi FROM profiles
UNION ALL
SELECT 'friendships', COUNT(*) FROM friendships
UNION ALL
SELECT 'servers', COUNT(*) FROM servers
UNION ALL
SELECT 'channels', COUNT(*) FROM channels
UNION ALL
SELECT 'messages', COUNT(*) FROM messages;

-- dm_channels ve dm_participants için ayrı kontrol (tablo yoksa hata vermemesi için)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dm_channels') THEN
        RAISE NOTICE 'dm_channels sayısı: %', (SELECT COUNT(*) FROM dm_channels);
    ELSE
        RAISE NOTICE 'dm_channels tablosu MEVCUT DEĞİL';
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dm_participants') THEN
        RAISE NOTICE 'dm_participants sayısı: %', (SELECT COUNT(*) FROM dm_participants);
    ELSE
        RAISE NOTICE 'dm_participants tablosu MEVCUT DEĞİL';
    END IF;
END $$;

-- 7. FRIENDSHIPS TABLO YAPISI
-- =============================================================
SELECT '=== 7. FRIENDSHIPS TABLO YAPISI ===' AS section;

SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'friendships'
ORDER BY ordinal_position;

-- 8. ÖRNEK FRİENDSHİP VERİLERİ
-- =============================================================
SELECT '=== 8. ÖRNEK FRİENDSHİP VERİLERİ (İlk 5) ===' AS section;

SELECT 
    f.id,
    f.user_id_1,
    f.user_id_2,
    f.status,
    p1.username AS user1_name,
    p2.username AS user2_name
FROM friendships f
LEFT JOIN profiles p1 ON f.user_id_1 = p1.id
LEFT JOIN profiles p2 ON f.user_id_2 = p2.id
LIMIT 5;

-- 9. REALTIME YAPILANDIRMASI (Opsiyonel - bazı sürümlerde çalışmayabilir)
-- =============================================================
SELECT '=== 9. REALTIME - Bu adım atlanıyor (sürüm uyumsuzluğu) ===' AS section;

-- 10. MEVCUT KULLANICI (TEST)
-- =============================================================
SELECT '=== 10. MEVCUT KULLANICI TESTİ ===' AS section;

SELECT 
    auth.uid() AS current_user_id,
    CASE WHEN auth.uid() IS NOT NULL THEN '✅ Oturum Açık' ELSE '❌ Oturum Yok' END AS oturum_durumu;

-- 11. ÖZET RAPOR
-- =============================================================
SELECT '=== 11. ÖZET RAPOR ===' AS section;

SELECT 
    'DM Sistemi' AS sistem,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dm_channels')
        AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'dm_participants')
        THEN '✅ Tablolar Mevcut'
        ELSE '❌ Tablolar Eksik'
    END AS durum;

-- =============================================================
-- DİAGNOSTİK TAMAMLANDI
-- =============================================================
SELECT '=== DİAGNOSTİK TAMAMLANDI ===' AS section;
