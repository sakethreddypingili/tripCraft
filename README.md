# 🧭 TripCraft — Next-Gen AI Travel Engine & Visual Route Planner

<p align="center">
  <img src="public/favicon.svg" width="96" height="96" alt="TripCraft Logo" />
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

## Table of Contents
1. [Overview](#1-overview)
   - [Problem Statement](#11-problem-statement)
   - [Core Architecture & Pillars](#12-core-architecture--pillars)
2. [Comprehensive Feature & Technical Breakdown](#2-comprehensive-feature--technical-breakdown)
   - [AI Prompt Engine & Schema Validation](#21-ai-prompt-engine--schema-validation)
   - [Interactive Visual Route Map Engine](#22-interactive-visual-route-map-engine)
   - [Dual-Layer AI Refinement System](#23-dual-layer-ai-refinement-system)
   - [Cloud Database & Authentication System](#24-cloud-database--authentication-system)
   - [Schema Inspector & Multi-Format Export](#25-schema-inspector--multi-format-export)
3. [System Design & Component Architecture](#3-system-design--component-architecture)
   - [Directory Structure](#31-directory-structure)
   - [Data Flow Architecture](#32-data-flow-architecture)
4. [Guide to Running Locally](#4-guide-to-running-locally)
   - [Prerequisites](#41-prerequisites)
   - [Environment Configuration](#42-environment-configuration)
   - [Installation & Execution](#43-installation--execution)
5. [Production Build & Deployment](#5-production-build--deployment)
   - [Building for Production](#51-building-for-production)
   - [GitHub Pages Deployment](#52-github-pages-deployment)
6. [License](#6-license)

---

## 1. Overview

### 1.1 Problem Statement
Traditional travel planning software is fragmented, prone to unreasonable geographic routing, and lacks structured AI outputs. Most AI tools return unformatted text blocks that require manual organization. TripCraft solves this by combining Large Language Model processing with a strict JSON contract schema, geographical clustering algorithms, and a visual node-trail user interface.

### 1.2 Core Architecture & Pillars
- **Strict JSON Contract**: Enforces valid JSON outputs from Gemini AI, preventing malformed responses from breaking the UI.
- **Geographical & Temporal Logic**: Groups daily stops logically by physical proximity and time of day (Morning, Afternoon, Evening).
- **Interactive Visual Roadmap**: Replaces plain lists with serpentine route trails, category color-coded node rings, and side-branching destination cards.
- **Dual-Layer AI Editing**: Allows users to refine either the entire trip or individual targeted days using natural language instructions.
- **Resilient Multi-Tier Storage**: Connects to Supabase PostgreSQL while maintaining zero-downtime local storage and session persistence fallbacks.

---

## 2. Comprehensive Feature & Technical Breakdown

### 2.1 AI Prompt Engine & Schema Validation
The AI prompt engine (`src/services/aiEngine.js`) enforces strict structural validation on raw LLM responses.

#### Required JSON Schema Contract:
```json
{
  "tripTitle": "String - Short, inspiring title (e.g., '4 Days in Tokyo')",
  "destination": "String - Main location",
  "totalDays": "Number - Total count of days planned",
  "summary": "String - 1-2 sentence overview of the trip style/vibe",
  "days": [
    {
      "dayNumber": "Number - 1, 2, 3...",
      "theme": "String - Brief theme for the day (e.g., 'Historical Highlights & Local Street Food')",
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

If the LLM response fails validation or is unavailable, the fallback dynamic itinerary generator builds a realistic, fully populated itinerary with valid categories, locations, and practical travel tips.

### 2.2 Interactive Visual Route Map Engine
Rendered in `src/components/JourneyMapView.jsx`, the Visual Route Map engine transforms raw day schedules into an intuitive trail:
- **Central Trail Line**: Dotted SVG vertical pathway guiding the user from Morning start to Evening completion.
- **Alternating Node Branching**: Even-indexed stops branch to the left; odd-indexed stops branch to the right.
- **Category Ring Badges**: Checkpoint rings highlighted by category-specific color palettes (`sightseeing`, `food`, `culture`, `outdoors`, `transit`).
- **Interactive Focus States**: Clicking a node ring highlights the corresponding destination card and displays tips and location details.

### 2.3 Dual-Layer AI Refinement System
Users can iteratively edit trip itineraries using natural language prompts without starting from scratch:
- **Whole Trip AI Refinement**: Modifies global trip characteristics (e.g., "Make the entire trip budget-friendly" or "Focus on vegetarian street food").
- **Day-Wise AI Refinement**: Modifies a specific day (e.g., "Replace Day 2 afternoon with museum visits") while preserving all other days intact.

### 2.4 Cloud Database & Authentication System
Integrated in `src/services/supabaseClient.js`:
- **Supabase Authentication**: Provides email and password account creation and sign-in.
- **Supabase PostgreSQL Persistence**: Saves user-created itineraries to the `trips` database table.
- **Fast Timeout Guard**: All network operations are wrapped in a 2-second timeout guard. If the network is slow or unreachable, data seamlessly falls back to `localStorage` and `sessionStorage`, ensuring zero freeze or loading locks.

### 2.5 Schema Inspector & Multi-Format Export
- **Schema JSON Payload Inspector**: Interactive modal displaying the formatted JSON schema payload for developer auditing.
- **JSON Payload Download**: One-click download of the raw `.json` file.
- **Text Summary Export**: One-click export of a formatted plain text `.txt` summary for offline reading.

---

## 3. System Design & Component Architecture

### 3.1 Directory Structure
```
tripcraft/
├── public/
│   ├── favicon.svg             # Lucide Compass SVG icon
│   └── logo.png                # Brand vector asset
├── src/
│   ├── components/
│   │   ├── PublicHeader.jsx    # Guest navigation header
│   │   ├── Navbar.jsx          # Authenticated app header with user state
│   │   ├── JourneyMapView.jsx  # Interactive Visual Route Map engine
│   │   ├── ItineraryView.jsx   # Master itinerary view & whole-trip AI refine
│   │   ├── JsonModal.jsx       # Raw JSON schema payload inspector modal
│   │   ├── DayCard.jsx         # Card-based timeline fallback view
│   │   └── StopCard.jsx        # Individual destination stop component
│   ├── pages/
│   │   ├── LandingPage.jsx     # Marketing landing page & live prompt terminal
│   │   ├── AuthPage.jsx        # Standalone Sign In / Create Account page
│   │   ├── DashboardPage.jsx   # Analytics cards & recent itineraries grid
│   │   ├── CreateTripPage.jsx  # AI itinerary generator form & custom days
│   │   └── TripHistoryPage.jsx # Paginated history view, search & favorites
│   ├── services/
│   │   ├── aiEngine.js         # Gemini API client, schema validator & refiners
│   │   ├── sampleItineraries.js# Preset itinerary fallback data
│   │   └── supabaseClient.js   # Supabase client, DB CRUD & session storage
│   ├── App.jsx                 # Main application view manager & route guards
│   ├── index.css               # Clean white design tokens & CSS utility classes
│   └── main.jsx                # Application entry point
├── package.json                # Dependencies and build scripts
├── vite.config.js              # Vite configuration & plugin setup
└── README.md                   # Project documentation
```

### 3.2 Data Flow Architecture
1. **User Input / Preset Selection** -> Submitted via `CreateTripPage.jsx`.
2. **AI Processing** -> Prompt sent to `generateItinerary` in `aiEngine.js`.
3. **Validation & Fallback** -> Verified against `validateItinerarySchema`.
4. **Cloud & Local Persistence** -> Saved via `saveTripToDatabase` in `supabaseClient.js`.
5. **UI Rendering** -> Rendered via `JourneyMapView.jsx` in `ItineraryView.jsx`.

---

## 4. Guide to Running Locally

Follow these instructions to run TripCraft locally on your development machine.

### 4.1 Prerequisites
Ensure you have the following installed on your system:
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher
- **Git**: Version 2.20.0 or higher

### 4.2 Environment Configuration
Create a `.env` file in the project root directory:

```env
VITE_GEMINI_API_KEY=""
VITE_SUPABASE_URL="https://wevzdgfdvvtaregcuikq.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndldnpkZ2ZkdnZ0YXJlZ2N1aWtxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzMDYzNTgsImV4cCI6MjEwMDg4MjM1OH0.Y0PD98BrhpQEwsLwiqadpAeYJIb0QK7p3b-MUO5csWM"
```

*Note: If `VITE_GEMINI_API_KEY` is left blank, the application automatically operates using the built-in dynamic itinerary generator.*

### 4.3 Installation & Execution

#### Step 1: Clone the Repository
```bash
git clone https://github.com/Abhijeetbatchu/tripcraft.git
cd tripcraft
```

#### Step 2: Install Project Dependencies
```bash
npm install
```

#### Step 3: Start the Development Server
```bash
npm run dev
```

#### Step 4: Access the Application
Open your web browser and navigate to:
```
http://localhost:5173/
```

---

## 5. Production Build & Deployment

### 5.1 Building for Production
To create an optimized production build:
```bash
npm run build
```
The compiled output will be generated in the `dist/` directory.

To preview the production build locally:
```bash
npm run preview
```

### 5.2 GitHub Pages Deployment
TripCraft is configured for automatic deployment to GitHub Pages using the `gh-pages` package.

To deploy to GitHub Pages:
```bash
npm run deploy
```

#### Live Production URL:
`https://Abhijeetbatchu.github.io/tripcraft/`

---

## 6. License

This project is open-source software licensed under the MIT License.
