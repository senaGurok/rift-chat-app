# 🏗️ RIFT Architecture Knowledge Base

## Project Overview
**Rift** - Next-generation communication platform (Discord-like)
- **Target**: 6M$ annual revenue
- **Users**: Gamers + Professionals hybrid

---

## 📁 Directory Structure

```
rift/
├── App.tsx                 # Root router (Auth/Dashboard)
├── index.html              # 🎨 MASTER CSS (Design Tokens :root)
├── src/index.css           # Tailwind v4 @theme integration
├── components/             # 119 React components
│   ├── admin/              # Admin dashboard
│   ├── auth/               # Login, Register, OAuth
│   ├── chat/               # Messages, Input, Embeds
│   ├── cosmetics/          # Shop, Inventory, Effects
│   ├── discovery/          # Server explore
│   ├── forum/              # Forum channels
│   ├── landing/            # Marketing pages
│   ├── layout/             # DashboardLayout, Sidebars
│   ├── modals/             # 29 modal components
│   ├── moderation/         # Mod dashboard
│   ├── music/              # Music player
│   ├── server/             # Member list
│   ├── social/             # Friends list
│   ├── ui/                 # 18 core UI components
│   ├── user/               # Profile card
│   └── voice/              # Voice room, MiniPlayer
├── stores/                 # 17 Zustand stores
├── hooks/                  # 10 custom hooks
├── lib/                    # Utilities (supabase, livekit)
├── pages/                  # 10 page components
└── types.ts                # 324 lines of TypeScript types
```

---

## 🎨 Design System Location

| File | Purpose |
|------|---------|
| `index.html:99-222` | **MASTER** CSS Variables (:root) |
| `src/index.css` | Tailwind v4 @theme directive |
| `tailwind.config.js` | Theme extensions |

---

## 🧩 Core Components

### Layout Components
| Component | File | Purpose |
|-----------|------|---------|
| DashboardLayout | `layout/DashboardLayout.tsx` | Main app shell |
| ServerRail | `layout/ServerRail.tsx` | Left server icons |
| ChannelSidebar | `layout/ChannelSidebar.tsx` | Channel list |
| ChatArea | `layout/ChatArea.tsx` | Message display |
| DMSidebar | `layout/DMSidebar.tsx` | DM conversations |

### UI Primitives
| Component | File | Purpose |
|-----------|------|---------|
| Button | `ui/Button.tsx` | Primary button |
| GlassPane | `ui/GlassPane.tsx` | Glassmorphism container |
| Avatar | `ui/Avatar.tsx` | User avatars |
| Input | `ui/Input.tsx` | Form inputs |
| Modal | `modals/*.tsx` | 29 modal types |

---

## 📦 State Management (Zustand)

| Store | Size | Purpose |
|-------|------|---------|
| useChatStore | 20KB | Messages, threads |
| useServerStore | 22KB | Servers, channels, categories |
| useVoiceStore | 18KB | Voice connections, WebRTC |
| useCosmeticsStore | 52KB | Shop, inventory, effects |
| useFriendStore | 10KB | Friends, DMs, requests |
| useAuthStore | 7KB | Authentication, session |

---

## 🔗 External Integrations

| Service | Purpose | Config |
|---------|---------|--------|
| Supabase | Auth + DB | `lib/supabase.ts` |
| LiveKit | Voice/Video | `lib/livekit.ts` |

---

## 📐 Current Design Tokens

```css
/* Colors */
--background: 232 33% 6%;      /* #0d0e12 */
--surface: 232 28% 10%;        /* #151720 */
--primary: 235 70% 60%;        /* Electric Indigo */

/* Radius */
--radius-sm: 4px;
--radius-md: 6px;
--radius-lg: 8px;
--radius-xl: 12px;

/* Typography */
Font: Plus Jakarta Sans
Mono: JetBrains Mono
```

---

## ⚠️ Known Design Issues

1. **Neon icon colors** in ServerRail (`text-emerald-400`, `text-amber-400`, etc.)
2. **Inconsistent spacing** across components
3. **Font weight variations** need standardization
4. **Contrast ratios** need WCAG AA audit
5. **Icon styles** vary between filled/outline
