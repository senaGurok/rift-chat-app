-- =============================================================
-- RIFT SUPABASE DİAGNOSTİK - BÖLÜM 2: DM TABLOLARI
-- =============================================================

-- BU SORGUYU ÇALIŞTIR:
SELECT 
    'dm_channels kolonları:' AS info,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'dm_channels'
UNION ALL
SELECT 
    'dm_participants kolonları:' AS info,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'dm_participants'
ORDER BY info, column_name;
