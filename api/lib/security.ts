import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitStore>();
const WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS = 15; // 15 requests per minute per IP

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetSec: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, {
      count: 1,
      resetTime: now + WINDOW_MS,
    });
    return { allowed: true, remaining: MAX_REQUESTS - 1, resetSec: 60 };
  }

  if (record.count >= MAX_REQUESTS) {
    const resetSec = Math.ceil((record.resetTime - now) / 1000);
    return { allowed: false, remaining: 0, resetSec };
  }

  record.count += 1;
  const resetSec = Math.ceil((record.resetTime - now) / 1000);
  return { allowed: true, remaining: MAX_REQUESTS - record.count, resetSec };
}

// SQL Injection & Security Input Sanitizer
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  
  // Basic security replacement for null bytes and dangerous shell escape characters
  return input
    .replace(/\0/g, '') // strip null bytes
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // strip executable inline script tags
    .trim();
}

// Check for malicious SQL patterns if needed
export function containsSqlInjection(str: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|EXEC|UNION|CREATE|TRUNCATE)\b\s+.*\b(FROM|INTO|TABLE|DATABASE|WHERE)\b)/i,
    /--\s*$/m,
    /;\s*(DROP|DELETE|UPDATE|ALTER)\b/i,
  ];
  return sqlPatterns.some((pattern) => pattern.test(str));
}

// Apply standard security headers
export function applySecurityHeaders(res: Response): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}
