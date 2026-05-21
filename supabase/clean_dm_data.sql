-- =============================================================
-- RIFT DM SİSTEMİ - ORPHAN TEMİZLİĞİ VE SIFIRDAN BAŞLAMA
-- =============================================================

-- 1. TÜM DM VERİLERİNİ TEMİZLE (yeniden başlamak için)
DELETE FROM dm_participants;
DELETE FROM dm_channels;

-- 2. KONTROL
SELECT 
    'dm_channels' AS tablo, 
    COUNT(*) AS kayit 
FROM dm_channels
UNION ALL
SELECT 
    'dm_participants', 
    COUNT(*) 
FROM dm_participants;

-- 3. SONUÇ
SELECT 'Tüm DM verileri temizlendi. Şimdi uygulamayı test edebilirsiniz!' AS mesaj;
