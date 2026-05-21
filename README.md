# 🌌 Rift Communication Platform

**Rift**, oyuncular, geliştiriciler ve topluluklar için tasarlanmış yeni nesil, yüksek performanslı ve estetik odaklı bir iletişim platformudur. Discord'un modern ve minimalist bir yeniden yorumlanmasıdır.

![Rift Banner](https://images.unsplash.com/photo-1614726365723-49cfae967b0d?auto=format&fit=crop&w=1200&q=80)

## ✨ Özellikler

### 📡 İletişim
*   **Gerçek Zamanlı Sohbet:** Supabase Realtime ile anlık mesajlaşma.
*   **Sesli & Görüntülü Görüşme:** LiveKit tabanlı düşük gecikmeli WebRTC altyapısı.
*   **Ekran Paylaşımı:** 720p/1080p/4K seçenekleri ile yüksek kaliteli yayın.
*   **Gelişmiş Ses İşleme:** Gürültü engelleme (Noise Gate), Ekolayzır ve Uzamsal Ses (Spatial Audio).

### 🛡️ Topluluk Yönetimi
*   **Rol & İzin Sistemi:** Detaylı yetkilendirme altyapısı.
*   **Moderasyon Araçları:** Ban, Kick, Timeout ve Denetim Kaydı (Audit Log).
*   **AutoMod:** Otomatik içerik filtreleme ve kelime engelleme.

### 🎮 Gamification & Ekonomi
*   **Seviye Sistemi:** Mesajlaştıkça XP kazanma ve seviye atlama.
*   **Rift Shop:** Sanal para (Coins) ile avatar çerçeveleri ve profil efektleri satın alma.
*   **Başarımlar:** İstatistiklere dayalı ödül sistemi.

### 🎨 Kişiselleştirme
*   **Profil Kartları:** Hareketli bannerlar ve özel biyografiler.
*   **Temalar:** Cyberpunk, AMOLED, Nature gibi farklı renk paletleri.

## 🛠️ Kurulum

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:

### Gereksinimler
*   Node.js 18+
*   npm veya yarn

### Adımlar

1.  **Depoyu Klonlayın:**
    ```bash
    git clone https://github.com/username/rift.git
    cd rift
    ```

2.  **Bağımlılıkları Yükleyin:**
    ```bash
    npm install
    ```

3.  **Geliştirme Sunucusunu Başlatın:**
    ```bash
    npm run dev
    ```

4.  **Uygulamayı Açın:**
    Tarayıcınızda `http://localhost:5173` adresine gidin.

## 🏗️ Mimari

Rift, modern web teknolojileri üzerine inşa edilmiştir:

*   **Frontend:** React 18, TypeScript, Vite
*   **State Management:** Zustand (Persist Middleware)
*   **Styling:** Tailwind CSS, Framer Motion
*   **Backend (BaaS):** Supabase (Auth, Database, Storage, Realtime)
*   **WebRTC:** LiveKit Cloud

## 🚀 Dağıtım (Deployment)

Proje, Vercel veya Netlify üzerinde çalışacak şekilde yapılandırılmıştır.

### Vercel
Kök dizindeki `vercel.json` dosyası SPA yönlendirmelerini (rewrites) otomatik olarak halleder.

1.  Vercel Dashboard'a gidin.
2.  "Add New Project" deyin ve GitHub reposunu bağlayın.
3.  Build Command: `npm run build`
4.  Output Directory: `dist`
5.  Deploy!

## 📄 Lisans

Bu proje MIT lisansı ile lisanslanmıştır.

---
*Created by Gemini Builder G3*