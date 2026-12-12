import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/adapters/ratelimit';
import {
  WritingAssistRequestSchema,
  BulletRewriteAssistSchema,
  SummaryAssistSchema,
} from '@/lib/llm/types';
import {
  invokeWritingProvider,
  resolveServerEnvWritingSettings,
} from '@/lib/llm/providers';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const rate = await checkRateLimit(`writing-assist:${clientIp}`, {
    limit: 20,
    windowMs: 60_000,
  });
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

  const result =
    parsedReq.data.task === 'rewrite-bullet'
      ? await invokeWritingProvider(
          settings,
          parsedReq.data,
          BulletRewriteAssistSchema
        )
      : await invokeWritingProvider(
          settings,
          parsedReq.data,
          SummaryAssistSchema
        );

  return NextResponse.json(result, { status: 200 });
}
