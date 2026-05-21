# 📋 Özellik Envanteri ve Durum

## ✅ Tamamlanan Özellikler

### İletişim
*   [x] **Gerçek Zamanlı Sohbet:** Mesajlaşma, düzenleme, silme, yanıtlama.
*   [x] **Sesli Sohbet:** LiveKit entegrasyonu, katılma/ayrılma, susturma.
*   [x] **Görüntülü Sohbet:** Kamera açma/kapama.
*   [x] **Ekran Paylaşımı:** 720p/1080p/4K seçenekleri ile.
*   [x] **Medya Yükleme:** Görsel ve dosya yükleme (Supabase Storage).
*   [x] **Anketler:** Kanal içi oylama sistemi.

### Sosyal
*   [x] **Arkadaşlık Sistemi:** İstek gönderme, kabul etme, engelleme.
*   [x] **DM (Direkt Mesaj):** Birebir ve grup mesajlaşma.
*   [x] **Kullanıcı Durumu:** Çevrimiçi, Boşta, Rahatsız Etmeyin, Özel Durum.
*   [x] **Profil Kartları:** Özelleştirilebilir banner, avatar ve biyografi.

### Sunucu Yönetimi
*   [x] **Sunucu Oluşturma/Katılma:** Davet kodu sistemi.
*   [x] **Kanal Yönetimi:** Metin, Ses ve Forum kanalları.
*   [x] **Rol ve İzinler:** Detaylı izin sistemi (Rol/Üye bazlı override).
*   [x] **Moderasyon:** Ban, Kick, Timeout (Zaman Aşımı).
*   [x] **Denetim Kaydı (Audit Log):** Sunucu içi işlemlerin kaydı.

### Ekonomi & Gamification
*   [x] **Seviye Sistemi (XP):** Mesajlaşarak XP kazanma.
*   [x] **Liderlik Tablosu:** Sunucu bazlı sıralama.
*   [x] **Mağaza (Rift Shop):** Kozmetik ürünler (Avatar çerçeveleri, efektler).
*   [x] **Envanter:** Satın alınan eşyaların yönetimi ve kuşanılması.
*   [x] **Başarımlar:** İstatistiklere dayalı ödül sistemi.

### Ses Özellikleri (Advanced)
*   [x] **Noise Suppression:** Gürültü engelleme.
*   [x] **Soundboard:** Ses efektleri çalma.
*   [x] **Ses Efektleri (Voice FX):** Robot, Telsiz, Yankı vb.
*   [x] **Görselleştirici:** Konuşma sırasında ses dalgası animasyonu.

---

## 🚧 Geliştirilmeye Açık Alanlar (Roadmap)

### Kısa Vadeli
1.  **Mobil Uyumluluk (PWA):** Mobil görünüm büyük oranda hazır, ancak `MobileHeader` ve `MobileTabBar` bileşenlerinde navigasyon iyileştirmeleri yapılabilir.
2.  **Bildirimler:** Push Notification entegrasyonu (Service Worker üzerinden).
3.  **Arama:** Mesaj geçmişinde detaylı arama (Full-text search).

### Uzun Vadeli
1.  **Backend Token Generation:** `lib/livekit.ts` içindeki token üretiminin sunucu tarafına (Supabase Edge Functions) taşınması. **(Kritik Güvenlik)**
2.  **Görüntülü Görüşme İyileştirmeleri:** Grid view düzenlemeleri, konuşanı öne çıkarma (Active Speaker).
3.  **Uçtan Uca Şifreleme (E2EE):** DM'ler için ekstra güvenlik katmanı.
