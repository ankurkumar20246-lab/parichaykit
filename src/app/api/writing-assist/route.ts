import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/adapters/ratelimit';
import { WritingAssistRequestSchema } from '@/lib/llm/types';
import {
  getSchemaForTask,
  invokeWritingProvider,
  resolveServerEnvWritingSettings,
} from '@/lib/llm/providers';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = await checkRateLimit(`writing-assist:${clientIp}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { available: false, reason: 'rate-limited' },
      { status: 200 }
    );
  }

  const settings = resolveServerEnvWritingSettings();
  if (settings.provider === 'none') {
    return NextResponse.json(
      { available: false, reason: 'unconfigured' },
      { status: 200 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { available: false, reason: 'invalid-json' },
      { status: 400 }
    );
  }

  const parsedReq = WritingAssistRequestSchema.safeParse(body);
  if (!parsedReq.success) {
    return NextResponse.json(
      { available: false, reason: 'invalid-payload' },
      { status: 400 }
    );
  }

  const schema = getSchemaForTask(parsedReq.data.task);
  const result = await invokeWritingProvider(settings, parsedReq.data, schema);
  return NextResponse.json(result, { status: 200 });
}
