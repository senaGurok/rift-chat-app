-- =============================================================
-- RIFT SUPABASE DİAGNOSTİK - BÖLÜM 1: TABLO KONTROLÜ
-- =============================================================
-- Her bölümü ayrı ayrı çalıştır - Supabase sadece son sorguyu gösterir

-- BU SORGUYU ÇALIŞTIR:
SELECT 
    table_name,
    CASE WHEN table_name IS NOT NULL THEN 'MEVCUT' ELSE 'YOK' END AS durum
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
    'invites'
)
ORDER BY table_name;
