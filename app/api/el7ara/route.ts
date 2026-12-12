import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const PLACES_SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.shortFormattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.regularOpeningHours',
  'places.currentOpeningHours',
  'places.businessStatus',
  'places.googleMapsUri',
  'places.googleMapsLinks',
  'places.photos',
  'places.reviews',
  'places.editorialSummary',
  'places.primaryTypeDisplayName',
  'places.internationalPhoneNumber',
  'places.nationalPhoneNumber',
  'places.websiteUri',
  'places.servesCoffee',
  'places.servesDessert',
  'places.servesBreakfast',
  'places.outdoorSeating',
  'places.dineIn',
  'places.takeout',
  'places.goodForGroups',
  'places.reservable',
  'places.priceLevel',
].join(',');

export async function GET(req: NextRequest) {
  const apiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  if (!apiKey) {
    return NextResponse.json(
      { place: null, error: { status: 'MISSING_API_KEY', message: 'Google Maps API key is not configured.' } },
      { status: 200 }
    );
  }

  const langParam = req.nextUrl.searchParams.get('lang');
  const languageCode = langParam === 'en' ? 'en' : 'ar';

  try {
    const response = await fetch(PLACES_SEARCH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': FIELD_MASK,
        'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
      },
      body: JSON.stringify({
        textQuery: 'El7ara Cafe 794 Street 211 Al Mandarah Bahri Montaza 2 Alexandria',
        pageSize: 3,
        languageCode,
        regionCode: 'EG',
        locationBias: {
          circle: {
            center: { latitude: 31.281, longitude: 30.015 },
            radius: 6000.0,
          },
        },
      }),
      cache: 'no-store',
    });

    const data = await response.json();

    if (response.status === 429 || data?.error?.status === 'RESOURCE_EXHAUSTED') {
      return NextResponse.json(
        { error: { status: 'RESOURCE_EXHAUSTED', message: data?.error?.message || 'Quota exceeded' } },
        { status: 429 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: { status: data?.error?.status || 'PLACES_ERROR', message: data?.error?.message || 'Failed to load place details' } },
        { status: response.status }
      );
    }

    const place = data?.places?.[0] ?? null;
    if (!place) {
      return NextResponse.json(
        { error: { status: 'NOT_FOUND', message: 'Place could not be resolved from Places API.' } },
        { status: 404 }
      );
    }

    return NextResponse.json({ place, languageCode });
  } catch (err) {
    return NextResponse.json(
      { error: { status: 'INTERNAL_ERROR', message: err instanceof Error ? err.message : 'Unexpected server error' } },
      { status: 500 }
    );
  }
}
