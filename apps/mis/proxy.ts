import type { NextRequest } from 'next/server';
import { basicAuth } from '@nully/core/auth';
export function proxy(request: NextRequest) { return basicAuth(request); }
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health).*)'] };
