-- =============================================================
-- RIFT DM SİSTEMİ - UPDATED_AT KOLON EKLEMESİ
-- =============================================================
-- Hata: column "updated_at" of relation "dm_channels" does not exist
-- Çözüm: Kolonu ekle
-- =============================================================

-- 1. dm_channels tablosuna updated_at kolonu ekle
ALTER TABLE dm_channels 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 2. Mevcut kayıtları güncelle
UPDATE dm_channels SET updated_at = created_at WHERE updated_at IS NULL;

-- 3. Trigger oluştur - her güncelleme veya mesaj gönderiminde updated_at'i güncelle
CREATE OR REPLACE FUNCTION update_dm_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS dm_channels_updated_at ON dm_channels;
CREATE TRIGGER dm_channels_updated_at
    BEFORE UPDATE ON dm_channels
    FOR EACH ROW
    EXECUTE FUNCTION update_dm_updated_at();

-- 4. Kontrol
SELECT 
    column_name, 
    data_type 
FROM information_schema.columns 
WHERE table_name = 'dm_channels' 
AND table_schema = 'public';

-- 5. Sonuç
SELECT 'updated_at kolonu eklendi! Şimdi DM sistemi çalışmalı.' AS mesaj;
