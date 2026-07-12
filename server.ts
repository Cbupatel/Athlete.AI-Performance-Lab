import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Helper to check and retrieve Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please add it via AI Studio settings.");
  }
  return new GoogleGenAI({ apiKey });
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 1. Analyze Athlete Fitness Data
app.post("/api/analyze", async (req, res) => {
  try {
    const { athlete, metrics, history = [] } = req.body;
    if (!athlete || !metrics) {
      return res.status(400).json({ error: "Missing athlete profile or fitness metrics" });
    }

    const ai = getGeminiClient();

    const prompt = `
You are an expert high-performance sports science analyst and athletic coach.
Analyze the following athlete's fitness test results.

Athlete Profile:
- Name: ${athlete.name}
- Sport: ${athlete.sport}
- Team: ${athlete.team}
- Age: ${athlete.age}
- Gender: ${athlete.gender}
- Coach: ${athlete.coach}

Current Test Metrics:
${JSON.stringify(metrics, null, 2)}

Previous Athlete Records / History (if any):
${JSON.stringify(history, null, 2)}

Please perform the following tasks:
1. Analyze every test metric individually based on athletic standards for their age, gender, and sport.
2. Explain what each result means (norms/categories).
3. Detect strengths and weaknesses.
4. Compare current performance with previous records. Calculate improvement or decline percentages.
5. Generate performance ratings (0-100) for the following pillars:
   - Overall Fitness Score (0-100)
   - Speed Score (0-100, based on 50m sprint)
   - Endurance Score (0-100, based on 1km run, beep test, cooper test)
   - Strength Score (0-100, based on sit-ups, push-ups, pull-ups)
   - Power Score (0-100, based on vertical jump, standing broad jump, medicine ball throw)
   - Agility Score (0-100, based on sprint, beep test or agility-related factors)
   - Flexibility Score (0-100, based on sit and reach)
6. Determine BMI Status (Underweight, Normal, Overweight, Obese) based on height (${metrics.height}cm) and weight (${metrics.weight}kg).
7. Assign an Overall Performance Grade (A+, A, B+, B, C, D).
8. Create a simple-language summary of their performance.
9. Suggest training priorities, recovery strategies, and a weekly focus.
10. Highlight injury risk warnings if any dangerous patterns are seen (e.g. hyper-strength with low flexibility, abnormal bmi, sudden drops).

Output MUST be strictly JSON format matching this schema (do NOT include any markdown wrappers, backticks, or text before/after the JSON):
{
  "overallFitnessScore": number (0-100),
  "speedScore": number (0-100),
  "enduranceScore": number (0-100),
  "strengthScore": number (0-100),
  "powerScore": number (0-100),
  "agilityScore": number (0-100),
  "flexibilityScore": number (0-100),
  "bmiStatus": "string",
  "athleteGrade": "A+" | "A" | "B+" | "B" | "C" | "D",
  "summary": "detailed athletic summary written in simple language",
  "strengths": ["strength 1", "strength 2", ...],
  "weaknesses": ["weakness 1", "weakness 2", ...],
  "improvements": {
    "metricName": percentage (e.g., 5.4 or -2.1),
    ...
  },
  "trainingPriorities": ["priority 1", "priority 2", ...],
  "recoveryStrategies": ["strategy 1", "strategy 2", ...],
  "weeklyFocus": ["focus 1", "focus 2", ...],
  "injuryWarnings": ["warning 1", ...]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text ? response.text.trim() : "";
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseErr) {
      // Fallback cleaner in case markdown block gets included
      const cleanJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
      result = JSON.parse(cleanJson);
    }

    res.json(result);
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze fitness data" });
  }
});

// 2. Parse Uploaded File (CSV, Excel, PDF) via Gemini
app.post("/api/parse-file", async (req, res) => {
  try {
    const { fileBase64, mimeType } = req.body;
    if (!fileBase64 || !mimeType) {
      return res.status(400).json({ error: "Missing file base64 data or mimeType" });
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            data: fileBase64,
            mimeType: mimeType
          }
        },
        `You are an expert sports science assistant. Extract the athlete's fitness test scores from this file (PDF, Excel, or CSV).
Extract as many of these fields as possible:
- 50 Meter Sprint (seconds)
- 1 Kilometer Run (seconds or total seconds, or mm:ss converted to seconds)
- Standing Broad Jump (meters)
- Medicine Ball Throw (meters)
- Beep Test (level or shuttle count or level.shuttles e.g. 9.4)
- Cooper Test (meters)
- Sit-ups (reps)
- Push-ups (reps)
- Pull-ups (reps)
- Vertical Jump (cm)
- Sit and Reach (cm)
- Height (cm)
- Weight (kg)
- BMI (number)
- Date (YYYY-MM-DD, or leave blank if not found)
- Athlete Name (string, or leave blank if not found)

Return the extracted metrics strictly in JSON format matching this schema:
{
  "athleteName": "string or empty if not found",
  "testDate": "YYYY-MM-DD or current date in YYYY-MM-DD",
  "metrics": {
    "sprint50m": number (seconds),
    "run1km": number (seconds),
    "standingBroadJump": number (meters),
    "medicineBallThrow": number (meters),
    "beepTest": number,
    "cooperTest": number (meters),
    "sitUps": number,
    "pushUps": number,
    "pullUps": number,
    "verticalJump": number (cm),
    "sitAndReach": number (cm),
    "height": number (cm),
    "weight": number (kg),
    "bmi": number
  }
}
If a field is not present or cannot be parsed, do NOT include it in the "metrics" object. Do not include markdown backticks.`
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text ? response.text.trim() : "";
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseErr) {
      const cleanJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
      result = JSON.parse(cleanJson);
    }

    res.json(result);
  } catch (error: any) {
    console.error("File parsing error:", error);
    res.status(500).json({ error: error.message || "Failed to parse file metrics using Gemini" });
  }
});

// Serve frontend build files in production or run Vite middleware in development
const isProd = process.env.NODE_ENV === "production";

if (!isProd) {
  // Dynamic import of createServer to avoid Vite bundle loading in production start
  import("vite").then(async ({ createServer }) => {
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Development server running on http://localhost:${PORT}`);
    });
  });
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Production server running on port ${PORT}`);
  });
}
