import { applySecurityHeaders, checkRateLimit, sanitizeInput, containsSqlInjection } from './lib/security';
import { processAiParsing, AiProviderType } from './lib/aiProviders';

export default async function handler(req: any, res: any) {
  if (res.setHeader) {
    applySecurityHeaders(res);
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Only POST is supported.' });
  }

  // Rate limiting check
  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket?.remoteAddress || '127.0.0.1';
  const limit = checkRateLimit(clientIp);

  res.setHeader('X-RateLimit-Remaining', limit.remaining.toString());

  if (!limit.allowed) {
    return res.status(429).json({
      error: `Rate limit exceeded. Please wait ${limit.resetSec} seconds before making another AI parse request.`,
    });
  }

  try {
    const { chatText, provider, customApiKey, promptContext } = req.body || {};

    if (!chatText || typeof chatText !== 'string' || chatText.trim().length === 0) {
      return res.status(400).json({ error: 'chatText is required and must be a non-empty string.' });
    }

    if (chatText.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'Payload size exceeds maximum allowed 5MB limit.' });
    }

    if (containsSqlInjection(chatText.slice(0, 5000))) {
      return res.status(400).json({ error: 'Invalid parameters: Potential malicious SQL code detected.' });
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
        error: result.error || 'Failed to process AI chat reconstruction',
        providerUsed: result.providerUsed,
      });
    }

    return res.status(200).json(result);
  } catch (err: any) {
    console.error('Error in /api/parse-ai:', err);
    return res.status(500).json({
      error: err.message || 'Internal server error while processing AI chat reconstruction',
    });
  }
}
