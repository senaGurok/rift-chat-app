# 📘 Geliştirici El Kitabı (Developer Handbook)

Bu proje üzerinde çalışırken uyulması gereken kurallar ve pratik rehberler.

## 1. Kod Standartları

*   **Risk Etiketleri:** Her dosyanın başında risk seviyesi belirtilmelidir.
    *   `// RISK: 🟢 LOW` (UI değişiklikleri, statik içerik)
    *   `// RISK: 🟡 MEDIUM` (API çağrıları, Store mantığı)
    *   `// RISK: 🔴 HIGH` (Auth, Ödeme, İzinler, Ses Çekirdeği)
*   **TypeScript:** `any` kullanımından kaçının. `types.ts` dosyasındaki interface'leri kullanın veya genişletin.
*   **İsimlendirme:**
    *   Store'lar: `use[Feature]Store` (örn: `useVoiceStore`)
    *   Bileşenler: PascalCase (örn: `ChatInput.tsx`)
    *   Hook'lar: `use` ile başlar (örn: `useHaptic.ts`)

## 2. Yeni Bir Modal Nasıl Eklenir?

Rift'te modallar merkezi olarak yönetilir. Yeni bir modal eklemek için:

1.  **UI Store'a Ekle:**
    `stores/useUIStore.ts` dosyasında:
    *   State'e `isMyModalOpen: boolean` ekleyin.
    *   Action'a `toggleMyModal: () => void` ekleyin.

2.  **Bileşeni Oluştur:**
    `components/modals/MyModal.tsx` oluşturun.
    *   `useUIStore`'dan state ve toggle fonksiyonunu çekin.
    *   `AnimatePresence` ve `GlassPane` kullanarak standart tasarımı koruyun.

3.  **Global Layout'a Monte Et:**
    `components/layout/DashboardLayout.tsx` dosyasına gidin.
    *   Bileşeni import edin.
    *   `<div id="global-overlays">` veya ana div içine yerleştirin (Z-index yönetimi için).

## 3. Ses Motoru ile Çalışmak

Ses motorunda değişiklik yaparken dikkatli olunmalıdır.

*   **ASLA** `AudioContext`'i bileşen içinde `useEffect` ile direkt oluşturmayın. `useRiftAudioEngine` hook'unu veya `AudioContextManager` singleton'ını kullanın.
*   Tarayıcıların "Autoplay Policy" kurallarına dikkat edin. Ses bağlamı (Context) her zaman bir kullanıcı etkileşimi (tıklama) sonrası başlatılmalıdır.

## 4. Performans İpuçları

*   **Büyük Listeler:** Mesaj listeleri ve üye listeleri için `Virtuoso` (Sanal Liste) kullanıyoruz. Binlerce elemanı DOM'a direkt basmayın.
*   **Zustand Seçicileri:** Store'dan veri çekerken sadece ihtiyacınız olanı çekin:
    *   ❌ `const { user, login } = useAuthStore();` (Tüm store değiştiğinde render olur)
    *   ✅ `const user = useAuthStore(s => s.user);` (Sadece user değiştiğinde render olur)

## 5. Renk Paleti ve Tema

`tailwind.config.js` içindeki `rift-*` renklerini kullanın.
*   `bg-rift-900`: Ana arka plan.
*   `bg-rift-800`: Kartlar ve paneller.
*   `text-rift-primary`: (#5865F2) Ana vurgu rengi (Marka).
*   `glass-morphism`: `GlassPane` bileşeni ile saydamlık efektleri.
