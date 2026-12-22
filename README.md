[readme.md](https://github.com/user-attachments/files/36706427/readme.md)
# Brawl Coach

**Know what to upgrade next.**

Brawl Coach is a precision-engineered analytics and coaching web application for Brawl Stars. Built with a minimalist, content-first design philosophy, it turns raw player tag data into clear, actionable upgrade priorities, trophy diagnostics, and AI-powered strategic reports.

---

## Philosophy

Most game stat trackers overwhelm players with visual clutter, intrusive ads, and noise. Brawl Coach takes the opposite approach:

* **Clarity over clutter:** High-contrast typography, generous whitespace, and native light and dark mode adaptation.
* **Actionable intelligence:** Every metric is distilled into a clear next step—whether that is recovering lost trophies, leveling an under-powered brawler, or optimizing a three-player squad.
* **Privacy by design:** No accounts, no tracking, and complete local control over saved player tags and generated reports.

---

## Capabilities

### 1. Instant Profile & Trophy Diagnostics
Enter any valid Brawl Stars player tag (e.g., `#2PP`) or import a raw player JSON payload to inspect your account at a glance:
* **Trophy Trajectory:** An interactive SVG timeline charting your last 25 matches, highlighting win streaks, net trophy swings, and exact timestamps.
* **Below Your Peak:** Automatically flags brawlers sitting 40 or more trophies below their personal record so you know where to recover lost ground.
* **Upgrade Next:** Identifies high-trophy brawlers (650+) operating at Power Level 9 or below that deliver the highest return on coin investment.

### 2. Deep Roster & Build Inspector
Explore your complete brawler roster with instant filtering, multi-criteria sorting, and live build completeness indicators:
* **Readiness Score (`0–100`):** A weighted composite score evaluating Power Level, unlocked Gadgets, Star Powers, Gears, Hypercharges, and account-wide trophy averages.
* **Visual Kit Matrix:** At-a-glance status for owned and missing Star Powers, Gadgets, Gears, and Hypercharges via the Brawlify CDN.

### 3. Tactical Match & Meta Insights
Segmented into four focused views—**Overview**, **Battles**, **Upgrades**, and **Squad**:
* **Tilt & Stop-Loss Check:** Monitors recent match velocity and MVP-in-loss ratios to recommend cooldowns before tilt compounds.
* **Nemesis & Counterplay:** Pinpoints the exact brawlers appearing most frequently in your recent defeats and pairs them with role-specific counter strategies.
* **Coin Efficiency Calculator:** Estimates exact coin costs to complete missing build slots on Power 7+ brawlers, ranked by trophy-per-coin efficiency.
* **Squad Trio Builder & Share Card:** Evaluates up to two teammates' tags to draft a balanced Power 9+ composition without role overlap, or exports a high-resolution `1080×1080` summary card for sharing.

### 4. Gemini AI Coaching Report
Generates a tailored, single-click strategic report synthesizing your roster power curve, tilt patterns, and recent battle log—complete with local persistence and clean **Export as PDF** print formatting.

---

## Architecture & Design System

Brawl Coach is engineered with zero build-step complexity on the client, pairing semantic HTML5 and modern CSS custom properties with lightweight progressive enhancement.

| Layer | Specification |
| :--- | :--- |
| **Typography** | System UI stack (`-apple-system`, `SF Pro Text`, `Inter`) with tight display tracking (`-0.015em` to `-0.04em`). |
| **Color Palette** | Adaptive light (`#f5f5f7` canvas / `#ffffff` surface) and dark (`#000000` canvas / `#1d1d1f` surface) themes with `#0071e3` primary actions. |
| **Geometry** | `18px` card corner radii, pill-shaped controls (`980px`), hairline borders (`1px`), and an `8px` spatial grid constrained to `1120px`. |
| **Backend Endpoints** | Expects `/api/player?tag={TAG}` (returning player profile, battle log, club members, and active events) and `POST /api/report` (powered by Gemini). |
| **External Assets** | Brawler portraits, profile icons, and kit assets served via Brawlify CDN and BrawlAPI. |

---

## Getting Started

### Prerequisites
* A modern web browser with ES2022+ support.
* A backend proxy exposing `/api/player` (connected to the official Brawl Stars API) and `/api/report` (connected to the Gemini API), **or** a raw player JSON export for offline inspection.

### Local Development
1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/brawl-coach.git
   cd brawl-coach
   ```
2. **Serve the application:**
   Because `index.html` is self-contained, you can serve it with any static or Node.js server alongside your API routes:
   ```bash
   npx serve .
   ```
3. **Offline / JSON Mode:**
   If running without live API keys, click the **Settings** icon next to the search bar and paste any valid `GET /v1/players/%23TAG` JSON response to inspect the full dashboard immediately.

---

## Legal & Attribution

This material is unofficial and is not endorsed by Supercell. For more information, see [Supercell's Fan Content Policy](https://supercell.com/en/fan-content-policy/). Game imagery and brawler metadata are provided by the [Brawlify CDN](https://brawlify.com).
