export interface PlacePhotoAttribution {
  displayName?: string;
  uri?: string;
  photoUri?: string;
}

export interface PlacePhotoData {
  name: string;
  widthPx?: number;
  heightPx?: number;
  authorAttributions?: PlacePhotoAttribution[];
}

export interface PlaceReviewData {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: {
    text?: string;
    languageCode?: string;
  };
  originalText?: {
    text?: string;
    languageCode?: string;
  };
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
  publishTime?: string;
}

export interface El7araPlaceDetails {
  id: string;
  displayName?: {
    text?: string;
    languageCode?: string;
  };
  primaryTypeDisplayName?: {
    text?: string;
    languageCode?: string;
  };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  regularOpeningHours?: {
    openNow?: boolean;
    weekdayDescriptions?: string[];
  };
  currentOpeningHours?: {
    openNow?: boolean;
    weekdayDescriptions?: string[];
  };
  googleMapsUri?: string;
  googleMapsLinks?: {
    placeUri?: string;
    directionsUri?: string;
    reviewsUri?: string;
    writeAReviewUri?: string;
    photosUri?: string;
  };
  internationalPhoneNumber?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  editorialSummary?: {
    text?: string;
    languageCode?: string;
  };
  servesCoffee?: boolean;
  servesDessert?: boolean;
  servesBreakfast?: boolean;
  outdoorSeating?: boolean;
  dineIn?: boolean;
  takeout?: boolean;
  goodForGroups?: boolean;
  reservable?: boolean;
  priceLevel?: string;
  photos?: PlacePhotoData[];
  reviews?: PlaceReviewData[];
}

export interface NearbySpot {
  id: string;
  name: string;
  address: string;
  primaryType: string;
  location: { lat: number; lng: number };
  rating?: number;
  userRatingCount?: number;
  openNow?: boolean;
  googleMapsUri?: string;
}

export function triggerQuotaExceeded() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

export function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('429')
  );
}

export function formatWhatsAppHref(phone?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}`;
}

export function formatCleanAddress(
  raw?: string | null,
  fallback = 'المندرة بحري، المنتزه ٢، الإسكندرية'
): string {
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/^[\d\u0660-\u0669\s]+(?:Street\s*[\d\u0660-\u0669]+|شارع\s*[\d\u0660-\u0669]+)?[\d\u0660-\u0669\s]*[،,\s]*/iu, '')
    .replace(/\s*[\d\u0660-\u0669]{4,}\s*$/u, '')
    .replace(/^[،,\s]+|[،,\s]+$/g, '')
    .trim();
  return cleaned || fallback;
}

