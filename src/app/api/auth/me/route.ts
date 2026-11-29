import { NextResponse } from 'next/server';
import { getAuthContext, unauthorized } from '../../../../lib/auth';

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) {
    return unauthorized();
  }

  return NextResponse.json({
    user: { id: auth.userId, email: auth.email, role: auth.role },
    profile: auth.profile,
  });
}
