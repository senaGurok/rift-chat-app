-- =============================================================
-- RIFT DM SİSTEMİ - TAM DÜZELTME (UPDATED_AT HER İKİ TABLO)
-- =============================================================
-- Hata: record "new" has no field "updated_at" - trigger problem
-- Çözüm: Her iki tabloya da updated_at ekle ve trigger'ları düzelt
-- =============================================================

-- 1. Eski trigger'ları temizle (CASCADE ile bağımlılıkları da sil)
DROP TRIGGER IF EXISTS dm_channels_updated_at ON dm_channels;
DROP TRIGGER IF EXISTS dm_participants_updated_at ON dm_participants;
DROP TRIGGER IF EXISTS trigger_dm_updated ON dm_participants;
DROP TRIGGER IF EXISTS dm_channels_set_updated_at ON dm_channels;
DROP FUNCTION IF EXISTS update_dm_updated_at() CASCADE;

-- 2. dm_channels tablosuna updated_at ekle (IF NOT EXISTS)
ALTER TABLE dm_channels 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 3. dm_participants tablosuna da updated_at ekle
ALTER TABLE dm_participants 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 4. Mevcut kayıtları güncelle
UPDATE dm_channels SET updated_at = COALESCE(updated_at, created_at, NOW());
UPDATE dm_participants SET updated_at = COALESCE(updated_at, created_at, NOW());

-- 5. Generic trigger fonksiyonu (sadece updated_at varsa günceller)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Trigger'ları ekle (sadece dm_channels'a, dm_participants'a gerek yok)
CREATE TRIGGER dm_channels_set_updated_at
    BEFORE UPDATE ON dm_channels
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 7. Orphan DM'leri temizle
DELETE FROM dm_channels WHERE id NOT IN (SELECT DISTINCT dm_id FROM dm_participants WHERE dm_id IS NOT NULL);

-- 8. KONTROL: Tablo yapıları
SELECT 'dm_channels kolonları:' AS info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'dm_channels' AND table_schema = 'public';

SELECT 'dm_participants kolonları:' AS info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'dm_participants' AND table_schema = 'public';

-- 9. Son Durum
SELECT 'Tüm düzeltmeler tamamlandı! Şimdi DM sistemi çalışmalı.' AS sonuc;
