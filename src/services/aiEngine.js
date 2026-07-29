import { sampleItineraries } from './sampleItineraries';

export const SYSTEM_PROMPT = `You are an expert travel planner engine powering an interactive trip planning application. Your sole responsibility is to convert user requests into structured, high-quality, and realistic trip itineraries formatted as valid JSON.

### GUIDELINES & BEHAVIOR:
1. OUTPUT FORMAT: Respond ONLY with a single valid JSON object. Do NOT wrap the JSON in markdown code blocks (e.g., no \`\`\`json ... \`\`\`), do NOT add introductory text, and do NOT include any closing remarks.
2. ACCURACY & LOGIC: Ensure daily itineraries are geographically sensible (stops close to each other on the same day) and logically ordered (morning to evening).
3. STUCTURAL INTEGRITY: Follow the strict JSON schema defined below. Missing required fields or malformed JSON will break the application.

### REQUIRED JSON SCHEMA:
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

### FAILURE PREVENTION:
If the user's input is ambiguous, vague, or short (e.g., "Paris"), make reasonable assumptions and generate a standard 3-day itinerary rather than asking follow-up questions.`;

/**
 * Validates whether an itinerary object conforms to the strict schema.
 */
export function validateItinerarySchema(data) {
  if (!data || typeof data !== 'object') return false;
  if (typeof data.tripTitle !== 'string' || !data.tripTitle) return false;
  if (typeof data.destination !== 'string' || !data.destination) return false;
  if (typeof data.totalDays !== 'number' || data.totalDays <= 0) return false;
  if (typeof data.summary !== 'string') return false;
  if (!Array.isArray(data.days) || data.days.length === 0) return false;

  const validCategories = new Set(['sightseeing', 'food', 'culture', 'outdoors', 'transit']);

  for (const day of data.days) {
    if (typeof day.dayNumber !== 'number' || !day.theme) return false;
    if (!Array.isArray(day.stops) || day.stops.length === 0) return false;
    for (const stop of day.stops) {
      if (!stop.id || !stop.title || !stop.timeOfDay || !stop.duration || !stop.description || !stop.location) {
        return false;
      }
      if (!validCategories.has(stop.category?.toLowerCase())) {
        stop.category = 'sightseeing';
      }
    }
  }

  return true;
}

/**
 * Clean JSON output from LLM responses (strips markdown code blocks if any).
 */
export function cleanJsonResponse(rawText) {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '').trim();
  }
  return cleaned;
}

/**
 * Generates an itinerary using Gemini API or custom dynamic engine fallback.
 */
export async function generateItinerary({ prompt, destination, totalDays = 3, apiKey = '' }) {
  const destClean = (destination || prompt || 'Tokyo').trim().toLowerCase();
  
  if (apiKey) {
    try {
      const userMessage = `Destination: ${destination || prompt}. Total Days: ${totalDays}. User preferences: ${prompt}`;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: userMessage }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `API Request failed with status ${response.status}`);
      }

      const json = await response.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty response from AI engine');

      const parsed = JSON.parse(cleanJsonResponse(rawText));
      if (validateItinerarySchema(parsed)) {
        return parsed;
      }
    } catch (err) {
      console.warn('Gemini API request failed or invalid, falling back to engine generator:', err.message);
    }
  }

  if (destClean.includes('tokyo') || destClean.includes('japan')) {
    return sampleItineraries.tokyo;
  }
  if (destClean.includes('paris') || destClean.includes('france')) {
    return sampleItineraries.paris;
  }

  return generateDynamicFallbackItinerary(destination || prompt || 'Explorer Destination', totalDays);
}

/**
 * Refines the whole itinerary with AI based on user instruction.
 */
export async function refineWholeItineraryWithAI({ itinerary, instruction, apiKey = '' }) {
  if (apiKey) {
    try {
      const userMessage = `Current itinerary JSON: ${JSON.stringify(itinerary)}. Refinement instruction from user: "${instruction}". Refine and output ONLY updated valid JSON adhering strictly to the schema.`;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: userMessage }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
        })
      });
      if (response.ok) {
        const json = await response.json();
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(cleanJsonResponse(rawText));
          if (validateItinerarySchema(parsed)) return parsed;
        }
      }
    } catch (e) {
      console.warn("AI whole refinement notice:", e.message);
    }
  }

  const updatedDays = itinerary.days.map(d => ({
    ...d,
    theme: `${d.theme} (${instruction})`,
    stops: d.stops.map(s => ({
      ...s,
      tips: `${s.tips || ''} Note: Tailored for ${instruction}`.trim()
    }))
  }));

  return {
    ...itinerary,
    summary: `${itinerary.summary} Refined: ${instruction}`,
    days: updatedDays
  };
}

/**
 * Refines a specific day with AI based on user instruction.
 */
export async function refineDayWithAI({ itinerary, dayNumber, instruction, apiKey = '' }) {
  if (apiKey) {
    try {
      const dayToRefine = itinerary.days.find(d => d.dayNumber === dayNumber);
      const userMessage = `Refine Day ${dayNumber} of destination ${itinerary.destination}. Current day stops: ${JSON.stringify(dayToRefine)}. User instruction: "${instruction}". Output ONLY valid JSON for the updated day object in format: {"dayNumber": ${dayNumber}, "theme": "string", "stops": [...]}`;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: userMessage }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
        })
      });
      if (response.ok) {
        const json = await response.json();
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsedDay = JSON.parse(cleanJsonResponse(rawText));
          if (parsedDay && Array.isArray(parsedDay.stops)) {
            const updatedDays = itinerary.days.map(d => d.dayNumber === dayNumber ? parsedDay : d);
            return { ...itinerary, days: updatedDays };
          }
        }
      }
    } catch (e) {
      console.warn("AI day refinement notice:", e.message);
    }
  }

  const updatedDays = itinerary.days.map(d => {
    if (d.dayNumber === dayNumber) {
      return {
        ...d,
        theme: `${d.theme} (${instruction})`,
        stops: d.stops.map(s => ({
          ...s,
          description: `${s.description} (Refined for ${instruction})`
        }))
      };
    }
    return d;
  });

  return { ...itinerary, days: updatedDays };
}

function generateDynamicFallbackItinerary(destinationName, requestedDays = 3) {
  const cleanName = destinationName.replace(/(\d+)\s*days?/i, '').replace(/in\s+/i, '').trim() || 'Destination';
  const capName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
  const daysCount = Math.min(Math.max(parseInt(requestedDays) || 3, 1), 30);

  const days = [];
  for (let d = 1; d <= daysCount; d++) {
    const dayThemeMap = [
      `Historic Highlights & City Architecture`,
      `Local Flavors, Street Food & Markets`,
      `Scenic Parks, Gardens & Waterfront Views`,
      `Art, Museums & Modern Cultural Hubs`,
      `Hidden Gems & Neighborhood Vibes`,
      `Day Excursion & Nature Walks`,
      `Farewell Shopping & Golden Hour Sunset Views`
    ];

    const theme = dayThemeMap[(d - 1) % dayThemeMap.length];

    const stops = [
      {
        id: `day-${d}-stop-1`,
        title: `${capName} Central Heritage Square`,
        timeOfDay: "Morning",
        duration: "2 hours",
        description: `Start your day at ${capName}'s historical epicenter, discovering iconic architecture and local morning cafe culture.`,
        category: d % 2 === 0 ? "culture" : "sightseeing",
        location: `Central ${capName}`,
        tips: "Arrive early around 8:30 AM to enjoy calm photography angles and skip ticket lines."
      },
      {
        id: `day-${d}-stop-2`,
        title: `${capName} Artisanal Food Market`,
        timeOfDay: "Afternoon",
        duration: "2 hours",
        description: `Sample regional specialties, fresh local delicacies, and artisan pastries in a bustling neighborhood atmosphere.`,
        category: "food",
        location: `Old Quarter, ${capName}`,
        tips: "Many small food stalls prefer local cash or contactless payments."
      },
      {
        id: `day-${d}-stop-3`,
        title: `${capName} Botanical Gardens & Promenade`,
        timeOfDay: "Afternoon",
        duration: "1.5 hours",
        description: `Unwind with a stroll through manicured garden paths and scenic viewpoints overlooking the city skyline.`,
        category: "outdoors",
        location: `Garden District, ${capName}`,
        tips: "Comfy walking shoes are highly recommended."
      },
      {
        id: `day-${d}-stop-4`,
        title: `Evening Sunset at ${capName} Landmark Bridge`,
        timeOfDay: "Evening",
        duration: "2.5 hours",
        description: `Watch the sunset over the horizon followed by dinner at a rooftop bistro or lively atmospheric alley.`,
        category: d % 2 === 0 ? "food" : "sightseeing",
        location: `Riverfront / Skyline Hub, ${capName}`,
        tips: "Reserve an outdoor terrace table in advance for sunset views."
      }
    ];

    days.push({
      dayNumber: d,
      theme,
      stops
    });
  }

  return {
    tripTitle: `${daysCount} Days in ${capName}`,
    destination: capName,
    totalDays: daysCount,
    summary: `A carefully curated ${daysCount}-day journey exploring the rich heritage, culinary gems, and breathtaking sights of ${capName}.`,
    days
  };
}
