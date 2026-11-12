import { NextRequest, NextResponse } from 'next/server';

const rateLimits: Record<string, number[]> = {};
const LIMIT = 100;
const WINDOW_MS = 60000;

export function rateLimit(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'anonymous';
  const now = Date.now();
  
  if (!rateLimits[ip]) {
    rateLimits[ip] = [];
  }
  
  // Filter out requests older than the window
  rateLimits[ip] = rateLimits[ip].filter(timestamp => now - timestamp < WINDOW_MS);
  
  if (rateLimits[ip].length >= LIMIT) {
    return new NextResponse('Too many requests', { status: 429 });
  }
  
  rateLimits[ip].push(now);
}
