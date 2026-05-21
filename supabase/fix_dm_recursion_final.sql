-- =============================================================
-- RIFT DM SİSTEMİ - KESİN RLS ÇÖZÜMÜ (SECURITY DEFINER)
-- =============================================================
-- Sorun: Infinite recursion (RLS policy kendi tablosunu sorguluyor)
-- Çözüm: SECURITY DEFINER fonksiyon ile RLS bypass ederek kontrol yap
-- =============================================================

-- 1. Helper Fonksiyon Oluştur (SECURITY DEFINER)
-- Bu fonksiyon RLS'yi bypass ederek kullanıcının DM'e katılıp katılmadığını kontrol eder
CREATE OR REPLACE FUNCTION is_dm_participant(check_dm_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER -- Bu önemli! Fonksiyonu oluşturanın yetkileriyle çalışır (postgres/admin)
SET search_path = public -- Güvenlik için search_path sabitle
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM dm_participants 
    WHERE dm_id = check_dm_id 
    AND user_id = auth.uid()
  );
END;
$$;

-- 2. Eski policy'leri temizle
DROP POLICY IF EXISTS "dm_participants_view_own" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_view_shared" ON dm_participants;
DROP POLICY IF EXISTS "dm_participants_select" ON dm_participants;

-- 3. Yeni Policy - Fonksiyon kullanarak
-- Artık tabloyu direkt sorgulamıyoruz, fonksiyon üzerinden kontrol ediyoruz
CREATE POLICY "dm_participants_select_final" ON dm_participants
FOR SELECT USING (
    -- Kendi kaydını gör
    user_id = auth.uid()
    OR
    -- VEYA katıldığın DM'in diğer kayıtlarını gör (fonksiyon ile)
    is_dm_participant(dm_id)
);

-- 4. KONTROL
SELECT 'SECURITY DEFINER fonksiyonu oluşturuldu ve Policy güncellendi.' AS sonuc;
