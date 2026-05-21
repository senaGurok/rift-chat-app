---
description: How to apply design system tokens when creating or editing components
---

# Design Token Application Workflow

## Before Editing Any Component

1. **Check Design System Guide**
   ```bash
   cat .agent/knowledge/DESIGN_SYSTEM.md
   ```

2. **Verify Current Tokens** (index.html:99-222)
   - `--radius-*` for border radius
   - `--foreground-*` for text colors
   - `--surface-*` for backgrounds

## Editing Rules

### Border Radius
```tsx
// ✅ CORRECT
className="rounded-md"   // 6px
className="rounded-lg"   // 8px
className="rounded-xl"   // 12px

// ❌ WRONG
className="rounded-3xl"  // 24px - TOO ROUND
className="rounded-[24px]" // Hardcoded
```

### Icon Colors
```tsx
// ✅ CORRECT
<Icon className="text-foreground-muted" />
<Icon className="text-foreground-faint" />

// ❌ WRONG  
<Icon className="text-emerald-400" />
<Icon className="text-pink-400" />
```

### Hover States
```tsx
// ✅ CORRECT
className="hover:bg-primary"
className="hover:bg-surface-hover"

// ❌ WRONG
className="hover:!bg-green-500"
className="hover:!bg-pink-500"
```

## After Editing

1. **Visual Check** - Open browser, verify changes
2. **Consistency Check** - Compare with similar components
3. **Contrast Check** - Ensure WCAG AA compliance
