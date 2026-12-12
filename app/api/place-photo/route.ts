import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const PHOTO_NAME_PATTERN = /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/;

export async function GET(req: NextRequest) {
  const apiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  if (!apiKey) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
  }

  const name = req.nextUrl.searchParams.get('name') ?? '';
  const maxWidthRaw = Number(req.nextUrl.searchParams.get('maxWidthPx') ?? '1200');
  const maxWidthPx = Number.isFinite(maxWidthRaw)
    ? Math.min(Math.max(Math.round(maxWidthRaw), 100), 2400)
    : 1200;

  if (!PHOTO_NAME_PATTERN.test(name)) {
    return NextResponse.json({ error: 'Invalid photo resource name' }, { status: 400 });
  }

  try {
    const mediaUrl = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidthPx}`;
    const res = await fetch(mediaUrl, {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
      },
      redirect: 'follow',
      cache: 'no-store',
    });

    if (res.status === 429) {
      return NextResponse.json(
        { error: { status: 'RESOURCE_EXHAUSTED', message: 'Photo quota exceeded' } },
        { status: 429 }
      );
    }

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch place photo' }, { status: res.status });
    }

    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buffer = await res.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=1800',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load photo media' }, { status: 500 });
  }
}
