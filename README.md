# 🔍 FoundIt! — Intelligent Lost & Found Ecosystem

A modern, production-grade Lost & Found web platform engineered for universities, corporate campuses, airports, and public venues. Combines **automated multi-factor matching**, **interactive geospatial tracking**, and an **anti-fraud chain-of-custody verification pipeline**.

---

## 🌟 Core Architecture & Features

### 1. 2-Click Reporting Wizard (`/components/ReportModal.tsx`)
- **"I Lost Something"**: Report item brand, category, approximate time, location, and an **encrypted distinguishing feature** (hidden from public view, used by staff to verify real owners).
- **"I Found Something"**: Register custody location (e.g., Campus Security Desk #2, Reception) and define a **Finder Challenge Question** (e.g., *"What wallpaper is on the lockscreen?"*).

### 2. Smart AI Match Radar (`/utils/matchingEngine.ts`)
Calculates an automated match probability score ($0-100\%$) across 4 dimensions:
- **Category Alignment (30%)**: Hierarchical category cross-matching.
- **Semantic & Keyword Overlap (35%)**: Tokenized text analysis over titles, descriptions, and tag sets.
- **Geospatial Proximity (25%)**: Real **Haversine formula** calculating kilometer distance between last known loss coordinates and found coordinates.
- **Temporal Alignment (10%)**: Chronological alignment and time-decay curves.

### 3. Interactive Geospatial Radar (`/components/InteractiveMap.tsx`)
- Powered by **Google Maps JavaScript API** (`/components/GoogleMapView.tsx`) when `VITE_GOOGLE_MAPS_API_KEY` is set.
- Falls back to Leaflet & OpenStreetMap tiles (`/components/LeafletMapView.tsx`) when no key is set or the script fails.
- **Rose Pins**: Lost items with loss radius.
- **Emerald Pins**: Recovered items currently in safe custody.
- **Dashed Indigo Vectors**: Dynamic match links connecting high-probability pairs across campus.

### 4. Zero-Fraud Chain-of-Custody & Claims Portal (`/components/ClaimsDashboard.tsx`)
- Claimant submits an answer to the finder's challenge question and uploads proof documents (receipts, past photos, serial numbers).
- Venue staff/administrators authenticate claims.
- **Dynamic Handover QR Pass**: Authorized claims generate a single-use authentication token and QR code for physical exchange.
- **Confetti Verification Celebration**: Physical handover is signed off and logged.

### 5. Insights & Recovery Analytics (`/components/StatsBanner.tsx`)
- Real-time recovery rates (e.g. 82%).
- Average turnaround time (16.4 hours).
- Category distribution breakdown.
- Chain-of-custody audit logs.

---

## 🚀 Getting Started

### Prerequisites
- Node.js `v18+` or `v20+` or `v24+`
- npm or pnpm

### Running Locally
```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Google Maps API key
1. In Google Cloud Console create a project, enable **Maps JavaScript API** and billing.
2. Create an API key and restrict it to your site's HTTP referrers.
3. Copy `.env.example` to `.env.local` and set:
```bash
VITE_GOOGLE_MAPS_API_KEY=your_browser_key_here
```
4. Restart `npm run dev`. In Freebuff you can save the same name under Project settings → Secrets instead of a file.

The map always renders: without a valid key it shows the OpenStreetMap fallback with a short notice.

### Building for Production
```bash
npm run build
```
Creates an optimized static production bundle in `dist/`.

---

## 🗂️ Project Structure

```text
d:/lost application/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx             # Sticky header, live radar beacon, navigation tabs
│   │   ├── ItemCard.tsx           # Category icons, badges, reward tags, quick actions
│   │   ├── InteractiveMap.tsx     # Full Leaflet geospatial map with match vectors
│   │   ├── SmartMatchesView.tsx   # Split comparison radar with breakdown scores
│   │   ├── ClaimsDashboard.tsx    # Ownership verification & QR pass simulator
│   │   ├── ClaimModal.tsx         # Challenge verification submission modal
│   │   ├── ReportModal.tsx        # 3-step reporting wizard with preset gallery
│   │   ├── ItemDetailModal.tsx    # Comprehensive item view & custody details
│   │   └── StatsBanner.tsx        # KPI metrics & recovery insights
│   ├── data/
│   │   └── mockData.ts            # High-fidelity realistic Stanford campus dataset
│   ├── types/
│   │   └── index.ts               # Strict TypeScript definitions
│   ├── utils/
│   │   └── matchingEngine.ts      # Haversine distance & semantic match scoring
│   ├── App.tsx                    # Root state, local persistence & view routing
│   ├── index.css                  # Tailwind v4 configuration & animations
│   └── main.tsx                   # React root entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```
