-- =============================================================
-- RIFT SUPABASE DİAGNOSTİK - BÖLÜM 5: VERİ VE FK KONTROLÜ
-- =============================================================

-- DM tabloları veri kontrolü
SELECT 
    'dm_channels' AS tablo, 
    COUNT(*) AS kayit_sayisi 
FROM dm_channels
UNION ALL
SELECT 
    'dm_participants' AS tablo, 
    COUNT(*) AS kayit_sayisi 
FROM dm_participants;
