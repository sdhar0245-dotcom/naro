import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

app.post("/api/synthesize-workflow", async (req, res) => {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt) {
    res.status(400).json({ error: "Please provide a natural language workflow prompt." });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Gemini API key is not configured in Secrets. Using deterministic blueprint synthesis.",
      code: "API_KEY_UNCONFIGURED",
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Convert this enterprise business automation request into a 5-step multi-agent workflow blueprint with a mandatory human-in-the-loop approval gate before external dispatch or write actions.\n\nRequest: "${prompt}"`,
      config: {
        systemInstruction:
          "You are NexaFlow AI's deterministic workflow architect. Produce concise, production-grade enterprise pipeline steps (Trigger, Data Ingest, AI Reasoning, Human Gate, Action Sink). Keep titles under 40 chars and descriptions crisp.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            workflowTitle: { type: Type.STRING },
            workflowSubtitle: { type: Type.STRING },
            scheduleLabel: { type: Type.STRING },
            estimatedLatency: { type: Type.STRING },
            estimatedCost: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.STRING },
                  category: { type: Type.STRING },
                  engineTag: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  statusLabel: { type: Type.STRING },
                },
                required: ["stepNumber", "category", "engineTag", "title", "description", "statusLabel"],
              },
            },
          },
          required: ["workflowTitle", "workflowSubtitle", "scheduleLabel", "estimatedLatency", "estimatedCost", "steps"],
        },
      },
    });

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText);
    res.json({ blueprint: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to synthesize workflow blueprint.";
    console.error("[/api/synthesize-workflow] Error:", message);
    res.status(502).json({ error: message });
  }
});

app.post("/api/synthesize-formula", async (req, res) => {
  const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
  const workbookName = typeof req.body?.workbookName === "string" ? req.body.workbookName.trim() : "workbook.xlsx";
  if (!query) {
    res.status(400).json({ error: "Please enter a natural language formula or reporting query." });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "Gemini API key is not configured in Secrets.",
      code: "API_KEY_UNCONFIGURED",
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Workbook: ${workbookName}\nUser query: "${query}"\nGenerate a valid Excel formula and 3 concise executive insights.`,
      config: {
        systemInstruction:
          "You are an enterprise financial & spreadsheet intelligence engine. Return a valid Excel formula (starting with =) and 3 concrete executive insights.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formula: { type: Type.STRING },
            executionMs: { type: Type.INTEGER },
            recordsImpacted: { type: Type.INTEGER },
            insights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["formula", "executionMs", "recordsImpacted", "insights"],
        },
      },
    });

    const rawText = (response.text ?? "{}").trim();
    res.json({ result: JSON.parse(rawText) });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to synthesize formula.";
    console.error("[/api/synthesize-formula] Error:", message);
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NexaFlow AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
