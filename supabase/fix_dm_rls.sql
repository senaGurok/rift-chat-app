-- =============================================================
-- RIFT DM SİSTEMİ - ACİL RLS DÜZELTMESİ
-- =============================================================
-- Sorun: dm_participants tablosuna INSERT yapılamıyor
-- Çözüm: Proper RLS policy'leri ekle
-- =============================================================

-- 1. Mevcut policy'leri temizle
DROP POLICY IF EXISTS "dm_participants_full_access" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_select" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_insert" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_delete" ON dm_participants;

-- 2. Yeni düzgün policy'ler ekle

-- Herkes kendi katıldığı DM'leri görebilir
CREATE POLICY "dm_participants_select" ON dm_participants
FOR SELECT USING (
    user_id = auth.uid() OR
    dm_id IN (SELECT dp.dm_id FROM dm_participants dp WHERE dp.user_id = auth.uid())
);

-- Herkes DM'e katılımcı ekleyebilir (kendisi dahil)
CREATE POLICY "dm_participants_insert" ON dm_participants
FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
);

-- Sadece kendi katılımını silebilir
CREATE POLICY "dm_participants_delete" ON dm_participants
FOR DELETE USING (
    user_id = auth.uid()
);

-- 3. dm_channels için de kontrol et
DROP POLICY IF EXISTS "dm_channels_all" ON dm_channels;
DROP POLICY IF EXISTS "DM oluşturma" ON dm_channels;
DROP POLICY IF EXISTS "Katılımcılar DMlerini görebilir" ON dm_channels;
DROP POLICY IF EXISTS "Users can create DMs" ON dm_channels;
DROP POLICY IF EXISTS "Users can view their DMs" ON dm_channels;

-- Herkes DM oluşturabilir
CREATE POLICY "dm_channels_insert" ON dm_channels
FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
);

-- Katılımcılar DM'i görebilir
CREATE POLICY "dm_channels_select" ON dm_channels
FOR SELECT USING (
    id IN (SELECT dm_id FROM dm_participants WHERE user_id = auth.uid())
);

-- 4. Eski orphan DM'leri temizle (katılımcısı olmayan)
DELETE FROM dm_channels 
WHERE id NOT IN (SELECT DISTINCT dm_id FROM dm_participants);

-- 5. Kontrol et
SELECT 
    'Policy eklendi - Şimdi uygulamayı test et!' AS sonuc,
    (SELECT COUNT(*) FROM dm_channels) AS dm_channels_sayisi,
    (SELECT COUNT(*) FROM dm_participants) AS dm_participants_sayisi;
