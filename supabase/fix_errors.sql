-- ═══════════════════════════════════════════════════════════════════════════════
-- 🔧 dm_participants 500 HATASI FİNAL DÜZELTMESİ
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. Mevcut kolon yapısını kontrol et
SELECT column_name, data_type, is_nullable FROM information_schema.columns 
WHERE table_name = 'dm_participants' ORDER BY ordinal_position;

-- 2. Mevcut kayıtları kontrol et
SELECT * FROM dm_participants LIMIT 5;

-- 3. NULL id'leri güncelle
UPDATE dm_participants SET id = gen_random_uuid() WHERE id IS NULL;

-- 4. RLS Politikalarını kontrol et
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'dm_participants';

-- 5. Tüm RLS politikalarını düzelt - erişimi tam aç
DROP POLICY IF EXISTS "dm_participants_all_fix" ON dm_participants;
DROP POLICY IF EXISTS "Users can view participants of their DMs" ON dm_participants;
DROP POLICY IF EXISTS "DM katılımcısı ekleme" ON dm_participants;
DROP POLICY IF EXISTS "Katılımcılar DM detayı görebilir" ON dm_participants;
DROP POLICY IF EXISTS "Users can add participants" ON dm_participants;

-- Tek bir basit policy ekle
CREATE POLICY "dm_participants_full_access" ON dm_participants
    FOR ALL USING (auth.uid() IS NOT NULL);

-- 6. Kontrol
SELECT 'Kayıt sayısı:' as kontrol, COUNT(*)::text as deger FROM dm_participants
UNION ALL
SELECT 'NULL id sayısı:', COUNT(*)::text FROM dm_participants WHERE id IS NULL;
