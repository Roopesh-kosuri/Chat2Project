import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { applySecurityHeaders, checkRateLimit, sanitizeInput, containsSqlInjection } from "./api/lib/security.js";
import { processAiParsing, AiProviderType } from "./api/lib/aiProviders.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Security DDoS Guard - 5MB max payload size
app.use(express.json({ limit: "5mb" }));

// Security Headers Middleware
app.use((_req, res, next) => {
  applySecurityHeaders(res);
  next();
});

// API Health Check Endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!(
      process.env.GEMINI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.GROQ_API_KEY ||
      process.env.DEEPSEEK_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.OPENROUTER_API_KEY
    ),
    app: "Chat2Project Backend",
    security: {
      rateLimiting: "Active (15 req/min)",
      payloadLimit: "5MB Guard",
      sqlInjectionGuard: "Active",
    }
  });
});

// AI Assisted Parsing Endpoint (Multi-Provider & Rate-Limited)
app.post("/api/parse-ai", async (req, res) => {
  const clientIp = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "127.0.0.1";
  const limit = checkRateLimit(clientIp);

  res.setHeader("X-RateLimit-Remaining", limit.remaining.toString());

  if (!limit.allowed) {
    return res.status(429).json({
      error: `Rate limit exceeded. Please wait ${limit.resetSec} seconds before making another AI parse request.`,
    });
  }

  try {
    const { chatText, provider, customApiKey, promptContext } = req.body || {};

    if (!chatText || typeof chatText !== "string" || chatText.trim().length === 0) {
      return res.status(400).json({ error: "chatText is required and must be a non-empty string." });
    }

    if (chatText.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: "Payload size exceeds maximum allowed 5MB limit." });
    }

    if (containsSqlInjection(chatText.slice(0, 5000))) {
      return res.status(400).json({ error: "Invalid parameters: Potential malicious SQL code detected." });
    }

    const sanitizedChat = sanitizeInput(chatText);
    const sanitizedContext = promptContext ? sanitizeInput(promptContext) : undefined;

    const result = await processAiParsing({
      chatText: sanitizedChat,
      provider: provider as AiProviderType,
      customApiKey,
      promptContext: sanitizedContext,
    });

    if (!result.success) {
      return res.status(500).json({
        error: result.error || "Failed to process AI chat reconstruction",
        providerUsed: result.providerUsed,
      });
    }

    return res.json(result);
  } catch (err: any) {
    console.error("Error in /api/parse-ai:", err);
    return res.status(500).json({
      error: err.message || "Failed to process AI chat reconstruction",
    });
  }
});

// Setup Vite or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chat2Project Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
