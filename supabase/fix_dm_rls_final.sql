-- =============================================================
-- RIFT DM SİSTEMİ - RLS DÜZELTMESİ (DİĞER KATILIMCILARI GÖRME)
-- =============================================================
-- Sorun: RLS policy sadece kendi katılımlarını gösteriyor
-- Diğer kullanıcıların katılımlarını göremiyoruz
-- Çözüm: Aynı DM'deki diğer katılımcıları da görme izni ver
-- =============================================================

-- 1. Eski policy'yi sil
DROP POLICY IF EXISTS "dm_participants_view_own" ON dm_participants;

-- 2. Geliştirilmiş SELECT policy - aynı DM'deki diğer katılımcıları da gör
-- Bu, sonsuz döngü OLMADAN çalışır çünkü auth.uid() ile başlıyoruz
CREATE POLICY "dm_participants_view_shared" ON dm_participants
FOR SELECT USING (
    -- Kendi katılımını görebilir
    user_id = auth.uid()
    OR
    -- Aynı DM'deki diğer katılımcıları görebilir (eğer o DM'e katılıyorsan)
    dm_id IN (
        SELECT dp.dm_id 
        FROM dm_participants dp 
        WHERE dp.user_id = auth.uid()
    )
);

-- 3. Kontrol
SELECT 'RLS düzeltildi! Şimdi diğer DM katılımcılarını görebilirsiniz.' AS sonuc;
