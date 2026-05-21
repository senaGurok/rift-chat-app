# 🎨 RIFT Design System Guide

## Philosophy
**"Premium SaaS meets Gaming"** - Professional enough for work, engaging enough for play.

---

## 🎯 Core Principles

1. **60-30-10 Color Rule**
   - 60% Background surfaces
   - 30% Content/text
   - 10% Accent (primary only)

2. **Sharper is Stronger**
   - Max radius: 12px (`rounded-xl`)
   - No `rounded-3xl` or `rounded-full` except avatars

3. **Compact Density**
   - Minimize whitespace
   - Information-rich layouts

4. **Monochromatic Icons**
   - Use `text-foreground-muted` for icons
   - No rainbow colors on navigation

---

## 🎨 Color Palette

### Backgrounds (60%)
```css
--background: 232 33% 6%;        /* #0d0e12 - Deepest */
--surface: 232 28% 10%;          /* #151720 - Cards */
--surface-elevated: 232 25% 14%; /* #1e2029 - Modals */
--surface-hover: 232 25% 18%;    /* #272a36 - Hover */
```

### Text (30%)
```css
--foreground: 0 0% 98%;            /* Primary */
--foreground-secondary: 220 15% 70%; /* Secondary */
--foreground-muted: 220 12% 55%;     /* Disabled */
--foreground-faint: 220 10% 40%;     /* Hints */
```

### Accent (10%)
```css
--primary: 235 70% 60%;    /* Electric Indigo (NOT neon) */
--accent: 175 70% 45%;     /* Cyan (sparingly) */
```

### Semantic
```css
--success: 152 76% 42%;  /* Green - Online */
--warning: 38 92% 50%;   /* Amber - Idle */
--danger: 0 72% 55%;     /* Red - Error/DND */
```

---

## 📐 Border Radius Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 4px | Pills, chips |
| `--radius-md` | 6px | Buttons, inputs |
| `--radius-lg` | 8px | Cards, sidebars |
| `--radius-xl` | 12px | Modals, large containers |
| `--radius-full` | 9999px | Avatars only |

### ❌ FORBIDDEN
- `rounded-3xl` (24px)
- `rounded-[24px]+`
- `rounded-full` on non-avatars

---

## 🔤 Typography

### Font Stack
```css
--font-sans: 'Plus Jakarta Sans', -apple-system, sans-serif;
--font-mono: 'JetBrains Mono', monospace;
```

### Scale
| Class | Size | Usage |
|-------|------|-------|
| `text-xs` | 11-12px | Timestamps, metadata |
| `text-sm` | 13-14px | Secondary text |
| `text-base` | 14-16px | Body text |
| `text-lg` | 16-18px | Headings |
| `text-xl` | 18-21px | Section titles |

### Weight Rules
- **400** - Body text
- **500** - Labels, secondary headings
- **600** - Primary headings, buttons
- **700** - Hero text only

---

## 🖼️ Icon Guidelines

### Style
- **Lucide React** library
- Use **outline** style consistently
- Size: 16-20px for UI, 24px for navigation

### Color Rules
```tsx
// ✅ CORRECT - Monochromatic
<Icon className="text-foreground-muted" />
<Icon className="text-foreground-faint" />

// ❌ WRONG - Rainbow colors
<Icon className="text-emerald-400" />
<Icon className="text-pink-400" />
<Icon className="text-amber-400" />
```

### Active State
```tsx
// Active icon
<Icon className="text-primary" />
<Icon className="text-foreground" />
```

---

## 📏 Spacing System

### Grid
- Base: 8px
- Use: `gap-2` (8px), `gap-3` (12px), `gap-4` (16px)

### Component Padding
| Element | Padding |
|---------|---------|
| Button sm | `px-3.5 py-2` |
| Button md | `px-5 py-2.5` |
| Card | `p-4` |
| Modal | `p-6` |

---

## 🔲 Shadows

```css
--shadow-sm: 0 2px 8px rgba(0,0,0,0.15);
--shadow-md: 0 4px 16px rgba(0,0,0,0.2);
--shadow-lg: 0 8px 32px rgba(0,0,0,0.25);
--shadow-glow: 0 0 20px hsl(var(--primary) / 0.25);
```

---

## ✅ Component Checklist

When creating/editing components, verify:

- [ ] Border radius uses design tokens (max `rounded-xl`)
- [ ] Colors use CSS variables (no hardcoded hex)
- [ ] Icons are monochromatic (`foreground-muted`)
- [ ] Spacing follows 8px grid
- [ ] Font weights are consistent
- [ ] No neon/rainbow colors except semantic status
