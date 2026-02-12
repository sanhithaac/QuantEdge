# QuantEdge UI Customization Guide

## 🎨 UI Files Reference

All UI files are in `frontend/src/`. Here's what each file controls:

---

## 📂 **Core Style Files**

### 1. `index.css` - Global Styles
**What it controls:**
- Color scheme (backgrounds, text, borders)
- Font families
- Card styles (`.card`, `.premium-card`)
- Button styles (`.btn`, `.btn-primary`, etc.)
- Navigation styles (`.nav-link`)
- Table styles
- Scrollbar appearance
- Badge styles (`.badge-success`, `.badge-danger`, etc.)

**Quick changes:**
```css
/* Change primary color */
--color-primary: #3b82f6;  /* Blue - change to any color */

/* Change background */
body {
  background: #ffffff;  /* White - change to dark: #0a0e1a */
}

/* Change card style */
.card {
  background: white;
  border-radius: 12px;  /* Make more/less rounded */
}
```

---

## 📂 **Layout Components**

### 2. `components/Layout.js` - Main Layout
**What it controls:**
- Sidebar width and style
- Header height and content
- Navigation menu items
- User profile section
- Search bar
- Notifications bell

**Key sections:**
- Lines 20-30: Sidebar width (`w-64` = 256px)
- Lines 50-70: Navigation items
- Lines 90-110: Header content
- Lines 120-140: User section

---

### 3. `components/MarketTicker.js` - Top Ticker Bar
**What it controls:**
- Scrolling market ticker at top
- Stock symbols displayed
- Price update frequency
- Ticker animation speed

---

## 📂 **Page Components**

### 4. `pages/Dashboard.js` - Main Dashboard
**What it controls:**
- Portfolio value cards (4 stat boxes at top)
- Performance chart
- Top holdings list
- Live market feed
- WebSocket connection for real-time data

**Key sections:**
- Lines 90-170: Top stat cards
- Lines 180-250: Performance chart
- Lines 260-320: Holdings list
- Lines 330-370: Live market feed

---

### 5. `pages/Trading.js` - Trading Interface
**What it controls:**
- Stock search
- Buy/Sell order form
- Order type selection (Market, Limit, Stop)
- Position display
- Order book

---

### 6. `pages/Portfolio.js` - Portfolio View
**What it controls:**
- Holdings table
- Position details
- P&L breakdown
- Asset allocation chart

---

### 7. `pages/Analytics.js` - Charts & Analysis
**What it controls:**
- Historical price charts
- Technical indicators
- Volume analysis
- Market sentiment

---

### 8. `pages/Watchlist.js` - Watchlist
**What it controls:**
- Saved symbols list
- Add/remove symbols
- Quick price view
- Alerts setup

---

### 9. `pages/PricingEngine.js` - Options Calculator
**What it controls:**
- Option pricing inputs
- Greeks display
- Model selection (Black-Scholes, Binomial, Monte Carlo)
- Results visualization

---

### 10. `pages/RiskAnalytics.js` - Risk Metrics
**What it controls:**
- VaR calculation
- Stress testing
- Portfolio risk metrics
- Risk charts

---

## 🎨 **Quick Customization Examples**

### Change Color Scheme (index.css)
```css
/* Dark Blue Theme */
body { background: #0a0e1a; color: #e4e7eb; }
.card { background: #151b2e; border-color: #1f2937; }

/* Light Theme */
body { background: #f9fafb; color: #111827; }
.card { background: white; border-color: #e5e7eb; }

/* Purple Theme */
.btn-primary { background: #8b5cf6; }
.nav-link.active { background: #8b5cf6; }
```

### Change Fonts (index.css)
```css
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

body {
  font-family: 'Poppins', sans-serif;
}
```

### Adjust Spacing (Layout.js)
```jsx
// Wider sidebar
<aside className="w-80">  {/* was w-64 */}

// Taller header
<header className="h-20">  {/* was h-16 */}

// More padding
<div className="p-10">  {/* was p-6 */}
```

### Change Card Style (index.css)
```css
.card {
  border-radius: 20px;  /* More rounded */
  padding: 32px;  /* More padding */
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);  /* Bigger shadow */
}
```

---

## 🔧 **Tailwind Classes Reference**

Common classes you'll see:
- `p-4` = padding 16px
- `m-4` = margin 16px
- `w-64` = width 256px
- `h-16` = height 64px
- `text-xl` = font size 20px
- `font-bold` = bold text
- `bg-blue-600` = blue background
- `rounded-lg` = rounded corners
- `shadow-lg` = large shadow

---

## 📝 **Tips**

1. **Start with `index.css`** - Change colors, fonts, and global styles
2. **Then `Layout.js`** - Adjust sidebar, header, navigation
3. **Finally pages** - Customize individual page layouts

4. **Use browser DevTools** - Right-click → Inspect to see what classes are applied

5. **Hot reload** - Changes appear instantly (npm run dev must be running)

---

## 🎯 **Most Common Changes**

1. **Colors**: Edit `index.css` color variables
2. **Spacing**: Change Tailwind classes (`p-4` → `p-6`)
3. **Fonts**: Import new fonts in `index.css`
4. **Layout**: Adjust widths in `Layout.js`
5. **Cards**: Modify `.card` class in `index.css`

---

**Happy customizing! 🎨**
