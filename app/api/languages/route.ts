import { NextResponse } from 'next/server';
import { INTERVIEW_LANGUAGES } from '@/lib/i18n/languages';

export async function GET() {
  return NextResponse.json(INTERVIEW_LANGUAGES);
}
