# 🧭 TripCraft — Next-Gen AI Travel Engine & Visual Route Planner

<p align="center">
  <img src="public/favicon.svg" width="80" height="80" alt="TripCraft Logo" />
</p>

<p align="center">
  <strong>An open-source, AI-powered travel planner engine that converts natural language requests into structured, geographically optimized, and realistic trip itineraries rendered as interactive visual route maps.</strong>
</p>

<p align="center">
  <a href="https://Abhijeetbatchu.github.io/tripcraft/"><img src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-4f46e5?style=for-the-badge&logo=github" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/React-19.2-61dafb?style=for-the-badge&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8.1-646cff?style=for-the-badge&logo=vite" alt="Vite">
  <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ecf8e?style=for-the-badge&logo=supabase" alt="Supabase">
  <img src="https://img.shields.io/badge/Gemini%20AI-1.5%20Flash-4285f4?style=for-the-badge&logo=google" alt="Gemini AI">
</p>

---

## 🌟 Executive Overview

**TripCraft** is an intelligent travel planning platform designed for modern travelers. Traditional trip planning is fragmented across map apps, review sites, and messy spreadsheets. TripCraft solves this by pairing Google's **Gemini AI** with a **strict JSON prompt engine** and an **interactive visual roadmap UI**.

Every generated trip is:
1. **Geographically Clustered**: Morning, afternoon, and evening stops are ordered logically to minimize travel time.
2. **Schema-Validated**: Strictly adheres to a contract schema (title, destination, days, timeOfDay, duration, categories, location, tips).
3. **AI Editable**: Supports refining the **entire trip** or targeted **day-by-day modifications** with AI.
4. **Cloud Synced & Persisted**: Automatically saved to **Supabase PostgreSQL** with resilient `sessionStorage` / `localStorage` fallbacks.

---

## 🚀 Live Demo & Deployment

- 🌐 **Live Web Application**: [https://Abhijeetbatchu.github.io/tripcraft/](https://Abhijeetbatchu.github.io/tripcraft/)
- 📦 **GitHub Repository**: [https://github.com/Abhijeetbatchu/tripcraft](https://github.com/Abhijeetbatchu/tripcraft)

---

## ✨ Key Features

### 🗺️ Interactive Visual Route Trail Map
- **Serial Milestone Nodes**: Visual serpentine trail connecting sequential stop checkpoints for each day.
- **Alternating Layout**: Stop cards alternate left and right along the route path for maximum readability.
- **Categorized Checkpoints**: Distinct visual badges and colors for `sightseeing`, `food`, `culture`, `outdoors`, and `transit`.

### 🤖 Dual-Level AI Editing & Refinement
- **✨ Refine Whole Trip**: Inject global preferences (*"Make the trip budget friendly"*, *"Add vegetarian street food stalls"*) across all days.
- **✨ Edit Day-Wise**: Targeted day edits (*"Replace afternoon with museum visit"*, *"Add late night jazz lounge"*).

### ⏱️ Flexible Duration & Custom Days
- Select standard trip durations (`1d` to `7d`) or enter **any custom duration** (`1` to `30` days).

### 🔍 JSON Payload Inspector & Instant Download
- **Schema Inspector Modal**: View raw, structured JSON output in real-time.
- **JSON Download**: Export formatted `.json` itinerary payloads directly to your device.
- **Text Summary Export**: Download human-readable `.txt` itinerary summaries.

### 🛡️ Supabase Auth & Cloud Database
- User authentication via **Supabase Auth** (Sign In / Sign Up).
- Automatic persistence to **Supabase PostgreSQL** (`trips` table).
- Resilient local storage fallback ensures zero downtime even during offline execution.

---

## 📄 Prompt Engine JSON Schema Specification

TripCraft enforces strict JSON output from LLM generators using the following schema specification:

```json
{
  "tripTitle": "String - Short, inspiring title (e.g., '4 Days in Tokyo')",
  "destination": "String - Main location",
  "totalDays": "Number - Total count of days planned",
  "summary": "String - 1-2 sentence overview of the trip style/vibe",
  "days": [
    {
      "dayNumber": "Number - 1, 2, 3...",
      "theme": "String - Brief theme for the day (e.g., 'Historic Highlights & Local Street Food')",
      "stops": [
        {
          "id": "String - Unique identifier for key tracking (e.g., 'day1-stop1')",
          "title": "String - Name of place or activity",
          "timeOfDay": "String - 'Morning' | 'Afternoon' | 'Evening'",
          "duration": "String - Estimated time (e.g., '2 hours')",
          "description": "String - Concise summary of what to do or see here",
          "category": "String - 'sightseeing' | 'food' | 'culture' | 'outdoors' | 'transit'",
          "location": "String - Address, neighborhood, or general area",
          "tips": "String - Practical advice (e.g., 'Book tickets ahead', 'Cash only')"
        }
      ]
    }
  ]
}
```

---

## 🛠️ Architecture & Tech Stack

- **Frontend Core**: React 19, Vite 8, JavaScript (ESNext)
- **Styling**: Tailwind CSS v4, Glassmorphism design tokens, Lucide Icons
- **Backend & Auth**: Supabase PostgreSQL, Supabase Auth
- **AI Engine**: Gemini 1.5 Flash API + Dynamic Rule Engine Fallback
- **Hosting**: GitHub Pages (`gh-pages`)

---

## 📁 Repository Structure

```
tripcraft/
├── public/
│   ├── favicon.svg             # Lucide Compass SVG icon
│   └── logo.png                # Brand identity asset
├── src/
│   ├── components/
│   │   ├── PublicHeader.jsx    # Guest / Landing header
│   │   ├── Navbar.jsx          # Authenticated App Navigation
│   │   ├── JourneyMapView.jsx  # Interactive Visual Route Trail Map
│   │   ├── ItineraryView.jsx   # Master Itinerary detail & AI Whole Trip controls
│   │   └── JsonModal.jsx       # Raw JSON Payload Inspector Modal
│   ├── pages/
│   │   ├── LandingPage.jsx     # Hero, typewriter prompt preview, features
│   │   ├── AuthPage.jsx        # Standalone Sign In / Create Account page
│   │   ├── DashboardPage.jsx   # Analytics cards & recent trips grid
│   │   ├── CreateTripPage.jsx  # AI generator form, custom days, style pills
│   │   └── TripHistoryPage.jsx # Paginated history, search & favorites
│   ├── services/
│   │   ├── aiEngine.js         # Gemini API client & schema validator
│   │   └── supabaseClient.js   # Supabase DB CRUD & auth session persistence
│   ├── App.jsx                 # View router & auth listener
│   └── index.css               # Clean white design tokens & animations
├── package.json
├── vite.config.js
└── README.md
```

---

## 💻 Local Setup & Installation

### 1. Prerequisites
- Node.js 18+ and npm installed on your machine.

### 2. Clone Repository
```bash
git clone https://github.com/Abhijeetbatchu/tripcraft.git
cd tripcraft
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory:
```env
VITE_GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### 5. Start Local Development Server
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

---

## 🚢 Deployment to GitHub Pages

To deploy your own fork to GitHub Pages:

```bash
npm run deploy
```

This script builds the production bundle and pushes it to the `gh-pages` branch.

---

## 🤝 Contributing

Contributions are welcome! If you'd like to improve the AI prompt engine, UI themes, or add new integrations:
1. Fork the project.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

<p align="center">Crafted with ❤️ by <strong>Abhijeetbatchu</strong> & Team TripCraft</p>
