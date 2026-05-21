# 🔧 Design Revisions Needed

## Priority: HIGH 🔴

### 1. ServerRail Icon Colors
**File:** `components/layout/ServerRail.tsx`
**Issue:** Neon colors on navigation icons
**Fix:** Replace with monochromatic `text-foreground-muted`

```tsx
// BEFORE (Lines 80-118)
<ShoppingBag className="text-emerald-400" />
<Crown className="text-amber-400" />
<Gift className="text-pink-400" />
<Sparkles className="text-violet-400" />
<Trophy className="text-orange-400" />

// AFTER
<ShoppingBag className="text-foreground-muted group-hover:text-foreground" />
<Crown className="text-foreground-muted group-hover:text-foreground" />
<Gift className="text-foreground-muted group-hover:text-foreground" />
<Sparkles className="text-foreground-muted group-hover:text-foreground" />
<Trophy className="text-foreground-muted group-hover:text-foreground" />
```

---

### 2. Button Hover States
**File:** `components/layout/ServerRail.tsx`
**Issue:** Rainbow hover backgrounds
**Fix:** Use consistent primary color

```tsx
// BEFORE
group-hover:!bg-green-500
group-hover:!bg-amber-500
group-hover:!bg-pink-500

// AFTER
group-hover:bg-primary
```

---

### 3. Loading Screen Logo
**File:** `components/ui/LoadingScreen.tsx`
**Issue:** `rounded-2xl` still present
**Fix:** Already updated via sed

---

## Priority: MEDIUM 🟠

### 4. Modal Borders
**Files:** All `modals/*.tsx`
**Issue:** Inconsistent border colors
**Fix:** Standardize to `border-white/10`

### 5. Chat Input
**File:** `components/chat/ChatInput.tsx`
**Issue:** Potential spacing issues
**Audit:** Check padding values

### 6. Friends List
**File:** `components/social/FriendsList.tsx`
**Issue:** May have color inconsistencies
**Audit:** Review icon colors

---

## Priority: LOW 🟢

### 7. Cosmetics System
**Files:** `components/cosmetics/*.tsx`
**Issue:** Heavy use of gradients and effects
**Note:** Acceptable for shop/gamification context

### 8. Landing Page
**Files:** `components/landing/*.tsx`
**Issue:** Separate design language (OK for marketing)

---

## Batch Fix Commands

### Remove all neon icon colors
```bash
# Find all neon text colors in components
grep -rn "text-emerald-\|text-pink-\|text-amber-\|text-violet-\|text-orange-" components/
```

### Replace with monochromatic
```bash
sed -i 's/text-emerald-400/text-foreground-muted/g' components/**/*.tsx
sed -i 's/text-pink-400/text-foreground-muted/g' components/**/*.tsx
sed -i 's/text-amber-400/text-foreground-muted/g' components/**/*.tsx
sed -i 's/text-violet-400/text-foreground-muted/g' components/**/*.tsx
sed -i 's/text-orange-400/text-foreground-muted/g' components/**/*.tsx
```
