-- =============================================================
-- RIFT SUPABASE DİAGNOSTİK - BÖLÜM 3: RLS DURUMU
-- =============================================================

-- BU SORGUYU ÇALIŞTIR:
SELECT 
    tablename AS tablo,
    CASE WHEN rowsecurity THEN 'RLS ACIK' ELSE 'RLS KAPALI' END AS rls_durumu
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
    'profiles',
    'servers',
    'channels',
    'messages',
    'friendships',
    'dm_channels',
    'dm_participants'
)
ORDER BY tablename;
