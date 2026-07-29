import { applySecurityHeaders } from './lib/security';

export default function handler(req: any, res: any) {
  if (res.setHeader) {
    applySecurityHeaders(res);
  }

  res.status(200).json({
    status: "ok",
    hasApiKey: !!(
      process.env.GEMINI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.GROQ_API_KEY ||
      process.env.DEEPSEEK_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.OPENROUTER_API_KEY
    ),
    app: "Chat2Project Backend API",
    security: {
      rateLimiting: "Active (15 req/min)",
      payloadLimit: "5MB Guard",
      sqlInjectionGuard: "Active",
    }
  });
}
