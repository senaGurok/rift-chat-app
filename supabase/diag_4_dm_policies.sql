-- =============================================================
-- RIFT SUPABASE DİAGNOSTİK - BÖLÜM 4: DM RLS POLİCY'LER
-- =============================================================

-- BU SORGUYU ÇALIŞTIR:
SELECT 
    tablename,
    policyname,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('dm_channels', 'dm_participants')
ORDER BY tablename, policyname;
