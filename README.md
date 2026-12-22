# Swiggy Pulse

**Context-Aware Campus Food Layer** — *Swiggy Food for Thought 2.0 Prototype*

Swiggy Pulse turns Swiggy from a static, address-based delivery app into a **context-aware campus food layer** built for Indian college students. It adapts menus, pricing, batching, routing, and hand-off rules to where a student actually is — in a hostel during exam week, inside a phone-free lab, past gate curfew, or stepping off a commuter train.

---

## Highlights & Core Features

### Demand-Graph Spine & Deadline Screen
- **My Fee Limit:** Students set a personal fee ceiling (e.g., `₹25`) instead of chasing friends for group carts.
- **2-Minute Deadline Screen:** Two minutes before dispatch, when a fee exceeds the limit, students choose between:
  1. **Order anyway** (`₹40` standalone fee)
  2. **Switch to an active-trip dish via Taste Memory** (`₹18` pooled fee — e.g., *Chicken Fried Rice*)
  3. **Auto-cancel** (`₹0` penalty)
- **Swiggy Money Wallet-Lock:** Authorises the max fee upfront and captures only the final lower fee (*"Approved ₹40 → Captured ₹0 fee"*), eliminating slow post-order refunds.

### 6 Core Campus Features
1. **Mess-Skip Credit Loop** — Mark *"Skipping mess dinner"* ≥ 3 hours ahead via QR check-in to unlock a **₹30** one-night Swiggy credit (zero college ERP/API integration required).
2. **9:30 PM Flash-Stash** — Unsold fresh items from nearby bakeries, cafes, and fest caterers listed as **₹59–₹79 Mystery Surplus Bags** (50–65% off), restricted to verified campus pincodes (`600127` / VIT Chennai demo).
3. **Dorm-Ready Filter & Gravy Guard** — Dishes tagged `zero-utensil`, `single-sitting`, and `low-gi`. Adding gravy dishes triggers a one-tap **Gravy Guard** sheet offering a spill-proof bowl & spoon kit.
4. **Exam-Week Focus-Pods** — 15-minute hostel-block pooling; at **4+ confirmed carts of ₹75+**, delivery and platform fees drop to **₹0** on one pooled rider trip.
   - *Flagship 9:35 PM flow:* `₹79 Flash-Stash Bakery Box − ₹30 Mess-Skip + ₹0 Focus-Pod = ₹49 Net`.
5. **Day-Scholar Transit Intercept** — Unlocks the `4:30–7:00 PM` commute window. Picks a station/bus exit, computes kitchen prep + OSRM rider transit, and **holds kitchen dispatch** with a live countdown so food arrives as you step off.
6. **Lab-Desk & Curfew Photo Drop** — Pre-authorised security desk / lab bench drop using an **HTML5 Canvas photo stamped with GPS (`12.8406° N, 80.1534° E`), timestamp, and Order ID** instead of a live OTP. Includes a **Dead-Zone / Offline Queue** toggle.

### 3 Student-Review Upgrades
- **Time-Shifted Gate Routing** — Clock-aware OpenStreetMap polygons automatically shift rider pins between **Hostel Block C Gate** (before 8 PM), **Academic Gate** (8–10 PM), and **Main Highway Gate** (after 10 PM curfew).
- **Mess-Gap Copilot** — Pairs a `₹65` protein/gravy side (`swiggy-food`) with curd/fruit/electrolytes (`swiggy-instamart`) inside the same pooled Hostel Pod (bypassing Instamart's ₹199 free-delivery barrier), plus budget post-exam events (`swiggy-scenes`).
- **Zero-Upload Privacy Verification** — Client-side **Tesseract.js** OCR parses college IDs locally (supports `.ac.in`, `.org`, `.res.in`). Only `{ is_verified_student: true, campus_id }` is emitted — **0 bytes of the ID image leave the device**.

### Failure Safeguards
- **Anti-Gaming Pod Lock** — Only confirmed orders count; pods lock on confirm; fee eligibility recalculates if someone cancels pre-dispatch.
- **1 km Rider Detour Cap** — Orders pool only if extra detour distance stays ≤ `1.0 km`; otherwise separate groups form automatically.
- **Off-Peak Fallback** — Undersubscribed pods offer regular delivery, joining a nearby active pod, or shifting to a later window.

---

## Swiggy MCP Architecture & Live Inspector

The full-width desktop web app sits beside a collapsible **Swiggy MCP Live Inspector** showing real-time structured JSON logs across four layers:

| Layer Badge | Source / Endpoint | Status in Prototype |
|---|---|---|
| `[AI-GEMINI]` / `[AI-FALLBACK]` | Google AI Studio (`gemini-2.5-flash`) + deterministic regex fallback | **LIVE** with `VITE_GEMINI_API_KEY` (3.5s timeout + zero-crash fallback) |
| `[MCP]` `swiggy-food` | `mcp.swiggy.com/food` — `search_restaurants`, `search_menu`, `update_food_cart`, `place_food_order` | Simulated (Builders Club schema, localhost-ready) |
| `[MCP]` `swiggy-instamart` | `mcp.swiggy.com/im` — `search_products`, `update_cart` | Simulated |
| `[MCP]` `swiggy-dineout` | `mcp.swiggy.com/dineout` — `search_restaurants_dineout`, `book_table` | Simulated |
| `[MCP]` `swiggy-scenes` | `swiggy.com` *(confirm endpoint)* — `discover_events` | Simulated |
| `[PULSE-LOCAL]` | Local context engine (`wallet_lock`, `mess_skip_rebate`, `pod_detour_check`, `gate_geofence_resolve`, `taste_memory_rank`, `zero_upload_id_verified`, `photo_drop_stamp`) | Live client-side engine |

Cross-tab **Focus-Pod** counters and **Flash-Stash** stock stay synced live via `BroadcastChannel` + `localStorage` so opening two browser tabs demonstrates real-time concurrency without any backend.

---

## Tech Stack (Zero-Cost Frontend-First)

- **Framework:** React 18 + Vite 6
- **Styling:** Tailwind CSS 3 (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`)
- **Icons:** Lucide React
- **Maps & Routing:** Leaflet.js + OpenStreetMap + OSRM public API (with deterministic offline fallback)
- **Privacy OCR:** Tesseract.js (in-browser WASM)
- **AI Copilot:** Google Gemini 2.5 Flash free tier REST API (with instant local fallback)
- **Proof-of-Delivery:** HTML5 Canvas GPS/Timestamp/Order-ID watermarking

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional — Works Without a Key)
Copy `.env.example` to `.env` and add your free [Google AI Studio](https://aistudio.google.com/) Gemini API key:
```bash
cp .env.example .env
```
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
> If no key is provided (or the API times out / rate-limits), the Campus Copilot automatically falls back to the deterministic local parser and logs `[AI-FALLBACK] deterministic_intent_parsed`.

### 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173`. Open a second tab to see live **BroadcastChannel** sync across Focus-Pods and Flash-Stash stock.

### 4. Build for Production
```bash
npm run build
npm run preview
```

---

## Guided 5-Scene Video Storyboard

Inside the docked **Swiggy MCP Live Inspector**, expand the **3-Minute Video Storyboard** strip to trigger every demo flow in one click:

1. **Zero-Upload Privacy Verify** — Opens `ZeroUploadIdSheet` with 1-click *Load Sample College ID (VIT Chennai)* → logs `[PULSE-LOCAL] zero_upload_id_verified`.
2. **9:35 PM Flagship ₹49 Flow** — Sets clock to `9:35 PM`, activates `₹30` Mess-Skip, pools a `₹79` Flash-Stash Bakery Box in the `3/4` Block A Pod → `₹79 − ₹30 + ₹0 = ₹49 Net`.
3. **2-Min Deadline Screen + Taste Memory** — Displays `Order anyway (₹40)` / `Switch to Chicken Fried Rice (₹18)` / `Auto-cancel (₹0)`.
4. **Day-Scholar Transit Intercept** — Switches to `5:30 PM Commute`, zooms the Leaflet map to Vandalur Rail Exit B, and starts the live *Hold Kitchen Dispatch* countdown.
5. **Curfew Gate Shift + Lab Photo-Drop** — Switches to `10:30 PM Curfew` (auto-routes to *Main Highway Gate*) and stamps an HTML5 Canvas shelf photo with `GPS: 12.8406° N, 80.1534° E`.

---

## Project Structure

```text
├── index.html
├── tailwind.config.js
├── .env.example
└── src/
    ├── App.jsx                         # Full-width desktop layout + docked MCP Inspector
    ├── context/PulseContext.jsx        # Global state, Storyboard runner & Gemini Copilot chain
    ├── data/                           # campusConfig, menuCatalog, activePods, transitStops, userProfile
    ├── services/                       # mcpEngine, pulseContextEngine, ocrService, geoService, syncService
    ├── components/
    │   ├── common/SwiggyAddButton.jsx  # FSSAI Veg/Non-Veg badges & ADD <-> - 1 + stepper
    │   ├── layout/                     # MobileFrame, SwiggyHeader, DesktopSidebar, BottomNav, StickyCartBar, BottomSheet
    │   ├── inspector/                  # McpInspectorPanel & LogEntryCard
    │   ├── features/                   # CopilotBar, MessSkipCard, FlashStash, FocusPod, DormReadyChips, TransitMap, MessGapCopilot
    │   └── sheets/                     # 8 interactive modal/bottom-sheet flows
    └── views/                          # HomeView, InstamartView, DineoutScenesView, PodsTrackerView
```

---

## Notes & Disclaimer
- Built as a student case-study prototype for **Swiggy Food for Thought 2.0**.
- Wallet-lock, voucher, and mess-rebate logic are implemented in the Swiggy Pulse client layer; Swiggy MCP endpoints/tool names reflect research notes and run in simulated localhost-ready mode.
- Never commit your real `.env` file.
