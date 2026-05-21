# 🏛️ Rift Mimari Dokümantasyonu

Bu belge, Rift projesinin teknik altyapısını, veri akışını ve temel mimari kararlarını açıklar.

## 1. Teknoloji Yığını (Tech Stack)

*   **Core:** React 19, TypeScript, Vite
*   **State Management:** Zustand (Persist Middleware ile LocalStorage entegrasyonu)
*   **Styling:** Tailwind CSS, Framer Motion (Animasyonlar)
*   **Backend & DB:** Supabase (PostgreSQL, Auth, Realtime, Storage)
*   **Real-time Communication:**
    *   **Ses/Video:** LiveKit (WebRTC)
    *   **Chat/Signaling:** Supabase Realtime
*   **Audio Processing:** Web Audio API + AudioWorklet (Noise Gate, Compressor, EQ)

## 2. Klasör Yapısı ve Sorumluluklar

```
src/
├── components/        # UI Bileşenleri
│   ├── admin/         # Yönetici paneli
│   ├── audio/         # Ses görselleştiricileri
│   ├── chat/          # Mesajlaşma, input, medya
│   ├── forum/         # Forum kanalı mantığı
│   ├── layout/        # Ana iskelet (Sidebar, Rail, Mobile)
│   ├── modals/        # Tüm global modallar
│   ├── ui/            # Yeniden kullanılabilir atomik bileşenler (Button, GlassPane)
│   └── voice/         # Ses odası ve kontroller
├── hooks/             # Özel React Hook'ları (Mantık katmanı)
├── lib/               # Yardımcı kütüphaneler ve API istemcileri
│   ├── audio/         # Ses motoru çekirdeği (AudioContextManager)
│   └── supabase.ts    # DB bağlantısı
├── pages/             # Sayfa düzeyinde bileşenler (Auth, vb.)
├── stores/            # GLOBAL STATE (İş mantığının merkezi)
└── types.ts           # TypeScript tip tanımları
```

## 3. Veri Akışı ve State Yönetimi

Rift, **Store-Driven** (Depo Güdümlü) bir mimari kullanır. Bileşenler (Components) genellikle sadece veriyi gösterir ve eylemleri tetikler. İş mantığı `stores/` altındadır.

*   **AuthStore:** Kullanıcı oturumu ve profil verileri.
*   **ServerStore:** Sunucular, kanallar, roller ve üyeler.
*   **ChatStore:** Mesajlar, thread'ler ve anlık mesajlaşma mantığı.
*   **VoiceStore:** LiveKit bağlantısı, ses cihazları ve katılımcı yönetimi.
*   **UIStore:** Modallar, paneller ve arayüz durumu.

**Örnek Akış (Mesaj Gönderme):**
1.  `ChatInput` bileşeni `useChatStore.sendMessage` fonksiyonunu çağırır.
2.  `ChatStore` önce **Optimistic Update** ile mesajı yerel listeye ekler (hız hissi için).
3.  Ardından Supabase'e `insert` isteği atar.
4.  Hata olursa yerel state geri alınır.
5.  Supabase Realtime, diğer kullanıcılara `INSERT` olayını yayınlar.

## 4. Ses Motoru (Rift Audio Engine)

Uygulama, tarayıcı varsayılanlarının ötesinde, profesyonel bir ses işleme zinciri (Pipeline) kullanır.

**Sinyal Akışı:**
`Mikrofon -> HighPass Filter -> Noise Gate (Worklet) -> Compressor -> EQ (10-Band) -> Reverb/Spatial -> Limiter -> Çıkış`

*   **AudioContextManager:** Singleton yapısındadır. Tüm ses düğümlerini (nodes) yönetir.
*   **AudioWorklet:** Ana thread'i bloklamadan ses analizi (Noise Gate) yapar.
*   **Spatial Audio:** LiveKit üzerinden stereo pan ve reverb efektleri ile mekansal ses simülasyonu yapılır.

## 5. Güvenlik Notları

*   **RLS (Row Level Security):** Supabase tarafında veritabanı güvenliği sağlanmalıdır. İstemci tarafı (frontend) güvenilemez kabul edilir.
*   **Token Üretimi:** Şu anda `generateDevToken` (LiveKit) istemci tarafında çalışmaktadır. **Prodüksiyonda bu işlem Edge Function'a taşınmalıdır.**
