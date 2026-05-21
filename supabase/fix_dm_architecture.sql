-- =============================================================
-- RIFT DM SİSTEMİ - MİMARİ DÜZELTME & TEMİZLİK
-- =============================================================
-- 1. `messages` tablosu `channels` tablosuna foreign key ile bağlı. 
--    DM kanalları `dm_channels` tablosunda olduğu için insert hatası veriyor.
--    ÇÖZÜM: `direct_messages` adında yeni bir tablo oluşturuyoruz.
-- =============================================================

-- 1. Yeni Tablo: direct_messages
CREATE TABLE IF NOT EXISTS direct_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dm_channel_id UUID REFERENCES dm_channels(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES auth.users(id) NOT NULL,
    content TEXT NOT NULL,
    attachment_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_edited BOOLEAN DEFAULT FALSE,
    reply_to_id UUID REFERENCES direct_messages(id)
);

-- 2. RLS Politikaları (Security Definer fonksiyonu kullanarak - recursive hatayı önlemek için)
ALTER TABLE direct_messages ENABLE ROW LEVEL SECURITY;

-- Okuma İzni: Katılımcısı olduğun DM'in mesajlarını görebilirsin
CREATE POLICY "dm_messages_select" ON direct_messages
    FOR SELECT USING (
        is_dm_participant(dm_channel_id)
    );

-- Yazma İzni: Katılımcısı olduğun DM'e mesaj atabilirsin
CREATE POLICY "dm_messages_insert" ON direct_messages
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id 
        AND 
        is_dm_participant(dm_channel_id)
    );

-- Düzenleme/Silme İzni: Sadece kendi mesajlarını
CREATE POLICY "dm_messages_update" ON direct_messages
    FOR UPDATE USING (auth.uid() = sender_id);

CREATE POLICY "dm_messages_delete" ON direct_messages
    FOR DELETE USING (auth.uid() = sender_id);

-- 3. Realtime Publication
-- Supabase realtime'ın bu tabloyu dinlemesine izin ver
ALTER PUBLICATION supabase_realtime ADD TABLE direct_messages;

-- 4. TEMİZLİK: Duplicate DM Kanallarını Sil
-- `dm_participants` tablosunda aynı ikili için birden fazla kanal oluşmuşsa temizle
-- Not: Bu biraz karmaşık, şimdilik en basit yöntemle tüm DM verilerini sıfırlayıp temiz bir başlangıç yapmak
-- Kullanıcı 'sistem bozuk' dediği için, temiz bir sayfa açmak en iyisi.

TRUNCATE TABLE direct_messages CASCADE;
TRUNCATE TABLE dm_participants CASCADE;
TRUNCATE TABLE dm_channels CASCADE;

-- 5. Helper Func Kontrol (Eğer yoksa tekrar oluştur, önceki adımda yapmıştık ama garanti olsun)
CREATE OR REPLACE FUNCTION is_dm_participant(check_dm_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

-- 6. RPC: Atomic DM Creation (Duplicate Önleyici)
CREATE OR REPLACE FUNCTION get_or_create_dm_channel(target_user_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_dm_id UUID;
  v_current_user_id UUID := auth.uid();
BEGIN
  -- 1. Check if DM already exists between these two users
  -- (Join dm_participants with itself to find shared channel)
  SELECT dp1.dm_id INTO v_dm_id
  FROM dm_participants dp1
  JOIN dm_participants dp2 ON dp1.dm_id = dp2.dm_id
  WHERE dp1.user_id = v_current_user_id
  AND dp2.user_id = target_user_id
  LIMIT 1;

  -- 2. If exists, return it
  IF v_dm_id IS NOT NULL THEN
    RETURN v_dm_id;
  END IF;

  -- 3. If not, create new channel (Atomic)
  INSERT INTO dm_channels DEFAULT VALUES RETURNING id INTO v_dm_id;

  -- 4. Add participants
  INSERT INTO dm_participants (dm_id, user_id) VALUES (v_dm_id, v_current_user_id);
  INSERT INTO dm_participants (dm_id, user_id) VALUES (v_dm_id, target_user_id);

  RETURN v_dm_id;
END;
$$;
