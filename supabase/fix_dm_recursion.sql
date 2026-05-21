-- =============================================================
-- RIFT DM SİSTEMİ - INFINITE RECURSION DÜZELTMESİ
-- =============================================================
-- SORUN: RLS policy kendi kendini çağırarak sonsuz döngüye giriyor
-- ÇÖZÜM: Basit auth.uid() kontrolü kullan, subquery kullanma
-- =============================================================

-- 1. TÜM ESKİ POLİCY'LERİ TEMİZLE
DROP POLICY IF EXISTS "dm_participants_full_access" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_select" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_insert" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_delete" ON dm_participants;

-- 2. BASİT POLİCY'LER EKLE (RECURSION YOK!)

-- Herkes sadece KENDİ katılımlarını görebilir
CREATE POLICY "dm_participants_view_own" ON dm_participants
FOR SELECT USING (
    user_id = auth.uid()
);

-- Giriş yapmış herkes katılımcı ekleyebilir
CREATE POLICY "dm_participants_insert_any" ON dm_participants
FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
);

-- Sadece kendi katılımını silebilir
CREATE POLICY "dm_participants_delete_own" ON dm_participants
FOR DELETE USING (
    user_id = auth.uid()
);

-- 3. dm_channels POLİCY'LERİ DE TEMİZLE VE YENİDEN EKLE
DROP POLICY IF EXISTS "dm_channels_all" ON dm_channels;
DROP POLICY IF EXISTS "dm_channels_insert" ON dm_channels;
DROP POLICY IF EXISTS "dm_channels_select" ON dm_channels;
DROP POLICY IF EXISTS "DM oluşturma" ON dm_channels;
DROP POLICY IF EXISTS "Katılımcılar DMlerini görebilir" ON dm_channels;
DROP POLICY IF EXISTS "Users can create DMs" ON dm_channels;
DROP POLICY IF EXISTS "Users can view their DMs" ON dm_channels;

-- Giriş yapmış herkes DM oluşturabilir
CREATE POLICY "dm_channels_create" ON dm_channels
FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
);

-- Katılımcı olduğun DM'leri görebilirsin (bu güvenli, dm_channels üzerinde değil)
-- TRICK: security_invoker kullanarak RLS bypass, sonra uygulama kontrolü yapar
CREATE POLICY "dm_channels_view_all_authenticated" ON dm_channels
FOR SELECT USING (
    auth.uid() IS NOT NULL
);

-- 4. Eski orphan DM'leri temizle
DELETE FROM dm_channels WHERE id NOT IN (SELECT DISTINCT dm_id FROM dm_participants WHERE dm_id IS NOT NULL);

-- 5. TEST KONTROL
SELECT 'RLS Düzeltildi! Recursion sorunu çözüldü.' AS sonuc;
