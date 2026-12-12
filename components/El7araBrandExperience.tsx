'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CakeSlice,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Compass,
  Croissant,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  ShoppingBag,
  Star,
  Sun,
  Users,
  Utensils,
  X,
  ZoomIn,
} from 'lucide-react';
import terraceHeroImg from '@/src/assets/images/el7ara_terrace_hero_1797035602013.jpg';
import coffeeStillImg from '@/src/assets/images/alexandria_coffee_still_1797035602996.jpg';
import { QuotaBanner } from '@/components/QuotaBanner';
import { MagneticButton } from '@/components/MagneticButton';
import {
  El7araPlaceDetails,
  formatCleanAddress,
  formatWhatsAppHref,
  triggerQuotaExceeded,
} from '@/lib/place-types';
import { COPY, Locale } from '@/lib/i18n';

function AlexandriaClock({ locale }: { locale: Locale }) {
  const [timeStr, setTimeStr] = useState<string>('--:--');

  useEffect(() => {
    const formatTime = () => {
      try {
        const now = new Date();
        setTimeStr(
          new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
            timeZone: 'Africa/Cairo',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }).format(now)
        );
      } catch {
        setTimeStr('--:--');
      }
    };
    formatTime();
    const timer = window.setInterval(formatTime, 30000);
    return () => window.clearInterval(timer);
  }, [locale]);

  return <span className="tabular-nums">{timeStr}</span>;
}

function toArabicOrdinal(num: number, locale: Locale): string {
  const padded = String(num).padStart(2, '0');
  if (locale === 'en') return padded;
  const eastern = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return padded.replace(/\d/g, (d) => eastern[Number(d)] ?? d);
}

function renderAttributeIcon(key: string) {
  const cls = 'w-5 h-5 stroke-[1.6] text-[#D49A56]';
  switch (key) {
    case 'dineIn':
      return <Utensils className={cls} />;
    case 'takeout':
      return <ShoppingBag className={cls} />;
    case 'outdoorSeating':
      return <Sun className={cls} />;
    case 'servesCoffee':
      return <Coffee className={cls} />;
    case 'servesBreakfast':
      return <Croissant className={cls} />;
    case 'servesDessert':
      return <CakeSlice className={cls} />;
    case 'goodForGroups':
      return <Users className={cls} />;
    case 'reservable':
      return <CalendarCheck className={cls} />;
    default:
      return <Coffee className={cls} />;
  }
}

interface WorkspaceProps {
  locale: Locale;
  onSelectLocale: (next: Locale) => void;
}

function El7araBrandWorkspace({
  locale,
  onSelectLocale,
}: WorkspaceProps) {
  const t = COPY[locale];
  const isRtl = locale === 'ar';

  const rootRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);

  const [curtainDismissed, setCurtainDismissed] = useState(false);

  const [place, setPlace] = useState<El7araPlaceDetails | null>(null);
  const [placeLoading, setPlaceLoading] = useState(true);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [placeRetryNonce, setPlaceRetryNonce] = useState(0);

  const [galleryOffset, setGalleryOffset] = useState(0);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [isRtl, locale]);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/el7ara?lang=${locale}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (
          res.status === 429 ||
          data?.error?.status === 'RESOURCE_EXHAUSTED'
        ) {
          triggerQuotaExceeded();
        }
        if (data?.error?.status === 'MISSING_API_KEY') {
          return null;
        }
        if (!res.ok || !data?.place) {
          throw new Error(
            data?.error?.message ||
              (locale === 'ar'
                ? 'تعذّر تحميل بيانات المكان الحية.'
                : 'Unable to load live place details.')
          );
        }
        return data.place as El7araPlaceDetails;
      })
      .then((loadedPlace) => {
        if (cancelled) return;
        if (loadedPlace) {
          setPlace(loadedPlace);
        }
        setPlaceLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setPlaceLoading(false);
        setPlaceError(
          err instanceof Error
            ? err.message
            : locale === 'ar'
              ? 'فشل الاتصال بخدمة خرائط جوجل.'
              : 'Failed to retrieve location details.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [locale, placeRetryNonce]);

  // GSAP Entrance Curtain & Hero Reveals
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const safetyTimer = window.setTimeout(() => {
      setCurtainDismissed(true);
    }, 2400);

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: reduce)', () => {
      setCurtainDismissed(true);
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            setCurtainDismissed(true);
          },
        });

        if (curtainRef.current) {
          tl.to('.curtain-mark', {
            opacity: 1,
            y: 0,
            duration: 0.3,
            ease: 'power2.out',
          })
            .to(curtainRef.current, {
              yPercent: -100,
              duration: 0.6,
              delay: 0.1,
              ease: 'power4.inOut',
            })
            .set(curtainRef.current, { display: 'none' });
        }

        tl.from(
          '.hero-stagger',
          {
            y: 22,
            opacity: 0,
            duration: 0.6,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.3'
        );

        gsap.fromTo(
          '.hero-parallax-media',
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }, root);

      return () => ctx.revert();
    });

    return () => {
      window.clearTimeout(safetyTimer);
      mm.revert();
    };
  }, []);

  // GSAP ScrollTrigger Reveals for Editorial Bands
  useEffect(() => {
    if (placeLoading) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((block) => {
          gsap.from(block, {
            y: 20,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
            immediateRender: false,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: block,
              start: 'top 92%',
              once: true,
            },
          });
        });

        ScrollTrigger.refresh();
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [placeLoading, locale]);

  const destination: google.maps.LatLngLiteral | null = useMemo(() => {
    if (
      place?.location &&
      typeof place.location.latitude === 'number' &&
      typeof place.location.longitude === 'number'
    ) {
      return {
        lat: place.location.latitude,
        lng: place.location.longitude,
      };
    }
    return null;
  }, [place]);

  const handleLanguageChange = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setPlaceLoading(true);
      setPlaceError(null);
      setGalleryOffset(0);
      setReviewIndex(0);
      onSelectLocale(next);
    },
    [locale, onSelectLocale]
  );

  const openingHours =
    place?.currentOpeningHours || place?.regularOpeningHours || null;
  const openStatusText = openingHours
    ? openingHours.openNow
      ? t.metrics.openNow
      : t.metrics.closedNow
    : place?.businessStatus === 'OPERATIONAL'
      ? t.metrics.operational
      : t.metrics.listedOnMaps;

  const googleMapsLink =
    place?.googleMapsUri || 'https://maps.app.goo.gl/CpFyckM2KmUmjBFG7';
  const directionsLink =
    place?.googleMapsLinks?.directionsUri || googleMapsLink;
  const reviewsLink = place?.googleMapsLinks?.reviewsUri || googleMapsLink;
  const writeReviewLink =
    place?.googleMapsLinks?.writeAReviewUri || googleMapsLink;

  const placePhotos = useMemo(() => place?.photos?.slice(0, 12) ?? [], [place]);
  const heroPlacePhoto = placePhotos[0] ?? null;
  const storyPhotoRight = placePhotos[1] ?? null;
  const storyPhotoLeft = placePhotos[2] ?? placePhotos[0] ?? null;
  const galleryPhotos = placePhotos;
  const placeReviews = useMemo(() => {
    const NEGATIVE_KEYWORDS = [
      'مش حلو',
      'وحش',
      'مش كويس',
      'سيء',
      'سئ',
      'غير جيد',
      'منيمام',
      'أغلى حاجة',
      'اغلى حاجة',
      'زبالة',
      'بطيء',
      'not good',
      'not great',
      'bad',
      'poor',
      'worst',
      'terrible',
      'rude',
    ];
    const raw = place?.reviews ?? [];
    return raw
      .filter((r) => {
        const text = (r.text?.text || r.originalText?.text || '').trim();
        if (typeof r.rating !== 'number' || r.rating < 5 || !text) return false;
        const lower = text.toLowerCase();
        return !NEGATIVE_KEYWORDS.some((kw) => lower.includes(kw));
      })
      .slice(0, 5);
  }, [place]);

  const verifiedPhone =
    place?.internationalPhoneNumber || place?.nationalPhoneNumber || null;
  const whatsappUrl = formatWhatsAppHref(place?.internationalPhoneNumber);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null || galleryPhotos.length === 0) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + (isRtl ? -1 : 1) + galleryPhotos.length) %
              galleryPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev + (isRtl ? 1 : -1) + galleryPhotos.length) %
              galleryPhotos.length
        );
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, galleryPhotos.length, isRtl]);

  const verifiedAttributes = useMemo(() => {
    if (!place) return [];
    const keys: Array<keyof typeof t.story.attributes> = [
      'dineIn',
      'takeout',
      'outdoorSeating',
      'servesCoffee',
      'servesBreakfast',
      'servesDessert',
      'goodForGroups',
      'reservable',
    ];
    return keys
      .filter((k) => Boolean(place[k]))
      .map((k) => ({ key: k, label: t.story.attributes[k].label }));
  }, [place, t]);

  const safeReviewIdx =
    placeReviews.length > 0 ? reviewIndex % placeReviews.length : 0;
  const activeReview = placeReviews[safeReviewIdx] ?? null;

  const visibleGallerySlice = useMemo(() => {
    if (galleryPhotos.length === 0) return [];
    const count = Math.min(3, galleryPhotos.length);
    return Array.from({ length: count }, (_, offset) => {
      const realIndex = (galleryOffset + offset) % galleryPhotos.length;
      return {
        photo: galleryPhotos[realIndex],
        realIndex,
      };
    });
  }, [galleryOffset, galleryPhotos]);

  const activeGalleryPhoto =
    galleryPhotos.length > 0
      ? galleryPhotos[galleryOffset % galleryPhotos.length]
      : null;

  return (
    <div
      ref={rootRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#14110E] text-[#F5EFE6]"
    >
      {/* Entrance Editorial Curtain */}
      {!curtainDismissed && (
        <div
          ref={curtainRef}
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-[#16120E] text-[#F5F1EA] flex flex-col items-center justify-center pointer-events-none motion-reduce:hidden"
        >
          <div className="curtain-mark opacity-0 translate-y-3 text-center">
            <p className="font-display text-5xl sm:text-7xl font-bold tracking-tight">
              الحارةُ
            </p>
            <p
              dir="ltr"
              className="mt-2 font-mono text-xs tracking-[0.35em] text-[#D6C7B2] uppercase"
            >
              7 A R A
            </p>
          </div>
        </div>
      )}

      <QuotaBanner />

      <main id="top" className="flex-1">
        {/* BAND 1: FULL-BLEED CINEMATIC HERO WITH INTEGRATED 3-ZONE TOP BAR */}
        <section className="hero-section relative min-h-[88vh] lg:min-h-[92vh] flex flex-col justify-between overflow-hidden bg-[#16120E] text-[#FAF8F4]">
          {/* Parallax Hero Backdrop */}
          <div className="hero-parallax-media absolute -inset-y-[8%] inset-x-0">
            {heroPlacePhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/place-photo?name=${encodeURIComponent(heroPlacePhoto.name)}&maxWidthPx=1600`}
                alt={
                  place?.displayName?.text
                    ? `${place.displayName.text} — Al Mandarah Bahri`
                    : 'El7ara Cafe Alexandria'
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={terraceHeroImg}
                alt={t.gallery.subtitleEmpty}
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover"
                sizes="100vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#16120E]/80 via-[#16120E]/50 to-[#16120E]/90" />
            <div className="absolute inset-0 bg-radial from-transparent via-[#16120E]/20 to-[#16120E]/65" />
          </div>

          {/* Integrated Top Bar: Strict 3-Zone Editorial Contract */}
          <header className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pt-6 pb-4 flex items-center justify-between gap-8">
            {/* Zone 1: Single Wordmark Link */}
            <a
              href="#top"
              className="inline-flex flex-col items-center text-[#FAF8F4] whitespace-nowrap shrink-0 group"
            >
              <span className="font-display text-2xl sm:text-[1.75rem] font-bold leading-none tracking-tight">
                {t.brandWordmark}
              </span>
              <span
                dir="ltr"
                className="mt-1 font-mono text-[9px] tracking-[0.34em] text-[#D8CBB8] uppercase"
              >
                {t.brandSub}
              </span>
            </a>

            {/* Zone 2: 4 Clean Text Links */}
            <nav
              aria-label={isRtl ? 'التنقل الرئيسي' : 'Primary navigation'}
              className="hidden md:flex items-center gap-6 text-xs sm:text-sm font-medium text-[#E9DFCE]"
            >
              <a
                href="#story"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.story}
              </a>
              <span aria-hidden="true" className="text-[#F5F1EA]/25">
                |
              </span>
              <a
                href="#gallery"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.gallery}
              </a>
              <span aria-hidden="true" className="text-[#F5F1EA]/25">
                |
              </span>
              <a
                href="#reviews"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.reviews}
              </a>
              <span aria-hidden="true" className="text-[#F5F1EA]/25">
                |
              </span>
              <a
                href="#map-explorer"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.map}
              </a>
            </nav>

            {/* Zone 3: Language Switch Control */}
            <div className="flex items-center gap-2 text-xs font-medium shrink-0">
              <button
                type="button"
                onClick={() => handleLanguageChange('ar')}
                className={`px-1.5 py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  locale === 'ar'
                    ? 'text-white font-semibold underline underline-offset-4'
                    : 'text-[#C7BBA8] hover:text-white'
                }`}
              >
                {t.hero.switchLangAr}
              </button>
              <span aria-hidden="true" className="text-[#F5F1EA]/30">
                |
              </span>
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`px-1.5 py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  locale === 'en'
                    ? 'text-white font-semibold underline underline-offset-4'
                    : 'text-[#C7BBA8] hover:text-white'
                }`}
              >
                {t.hero.switchLangEn}
              </button>
            </div>
          </header>

          {/* Centered Focal Lockup */}
          <div className="relative z-10 max-w-[1200px] w-full mx-auto px-5 sm:px-10 py-10 sm:py-16 flex flex-col items-center text-center">
            <div className="hero-stagger flex flex-col items-center">
              <h1
                className="font-display font-bold tracking-tight text-[#FAF8F4] leading-[1.0]"
                style={{
                  fontSize: 'clamp(4.25rem, 10vw, 8.25rem)',
                  textWrap: 'balance',
                }}
              >
                {locale === 'ar'
                  ? 'الحارةُ'
                  : place?.displayName?.text || 'El7ara Cafe'}
              </h1>
              <p
                dir="ltr"
                className="mt-2 font-mono text-base sm:text-xl tracking-[0.38em] text-[#EAE2D3] uppercase"
              >
                7 A R A
              </p>
            </div>

            <p className="hero-stagger font-serif-text mt-5 text-lg sm:text-2xl text-[#FAF8F4] font-normal max-w-xl">
              {place?.editorialSummary?.text || t.hero.statementFallback}
            </p>

            <p className="hero-stagger mt-2.5 text-xs sm:text-sm text-[#D8CBB8] flex flex-wrap items-center justify-center gap-1.5 max-w-lg">
              <MapPin className="w-3.5 h-3.5 text-[#D49A56] shrink-0" />
              <span>
                {placeLoading
                  ? t.metrics.checking
                  : formatCleanAddress(
                      place?.formattedAddress,
                      t.footer.addressFallback
                    )}
              </span>
            </p>

            {/* Live Open/Closed Status */}
            <div className="hero-stagger mt-5 inline-flex items-center gap-2 px-4 py-1.5 border border-[#F5F1EA]/25 bg-[#16120E]/65 backdrop-blur-sm text-xs text-[#FAF8F4]">
              <Clock className="w-3.5 h-3.5 text-[#D49A56]" />
              <span>{placeLoading ? t.metrics.checking : openStatusText}</span>
            </div>

            {/* Single Primary Hero CTA (Opens Google Maps directly on cafe pin) */}
            <div className="hero-stagger mt-6">
              <MagneticButton
                href={directionsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3 rounded-sm text-sm font-semibold bg-[#EDE7DC] text-[#1A1512] hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
              >
                <Navigation className="w-4 h-4 text-[#8B5A2B]" />
                <span>{t.hero.ctaPrimary}</span>
                {isRtl ? (
                  <ArrowLeft className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </MagneticButton>
            </div>
          </div>

          {/* Hero Bottom Bar: Photographer Credit + Scroll Affordance */}
          <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pb-6 flex items-end justify-between gap-4 text-xs text-[#C7BBA8]">
            <div>
              {heroPlacePhoto?.authorAttributions?.[0]?.displayName && (
                <span>
                  {t.gallery.photoBy}{' '}
                  {heroPlacePhoto.authorAttributions[0].displayName}
                </span>
              )}
            </div>

            <a
              href="#story"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#E7DEC8] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.hero.discoverLabel}</span>
              <span className="inline-flex items-center justify-center w-6 h-6 border border-[#E7DEC8]/45">
                <ChevronLeft className="w-3.5 h-3.5 -rotate-90 motion-safe:animate-pulse" />
              </span>
            </a>
          </div>
        </section>

        {placeError && (
          <div
            role="alert"
            className="max-w-[1440px] mx-auto px-5 sm:px-10 my-4"
          >
            <div className="p-4 border border-amber-500/35 bg-amber-950/50 text-amber-100 text-sm flex flex-wrap items-center justify-between gap-3">
              <span>{placeError}</span>
              <button
                type="button"
                onClick={() => {
                  setPlaceLoading(true);
                  setPlaceError(null);
                  setPlaceRetryNonce((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#221C17] border border-amber-500/40 text-amber-100 hover:bg-[#2C241E] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {t.mapSection.retry}
              </button>
            </div>
          </div>
        )}

        {/* BAND 2: SMOKED WALNUT 4-COLUMN HORIZONTAL EDITORIAL STORY STRIP */}
        <section
          id="story"
          className="reveal-block bg-[#1D1814] border-y border-[#F5EFE6]/10"
        >
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1 (Start in RTL = Right): Heart of Al Mandarah */}
            <div className="lg:col-span-3 p-8 sm:p-10 lg:p-12 flex flex-col justify-center border-b md:border-e lg:border-b-0 border-[#F5EFE6]/10 bg-[#1B1612]">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF8F4] leading-[1.2]">
                {t.story.heartKicker}
              </h2>
              <p className="font-serif-text mt-4 text-sm sm:text-base text-[#C9BEB0] leading-[1.85]">
                {t.story.heartBody}
              </p>
              <div className="mt-6 pt-4 border-t border-[#F5EFE6]/10 flex items-center justify-between gap-2 text-xs text-[#9E9180]">
                <span>{isRtl ? 'توقيت الإسكندرية' : 'Alexandria Time'}</span>
                <span dir="ltr" className="font-mono text-[#EAE2D3]">
                  <AlexandriaClock locale={locale} />
                </span>
              </div>
            </div>

            {/* Column 2: Architectural Venue Photo with Live Coordinates Overlay */}
            <div className="lg:col-span-3 relative min-h-[300px] lg:min-h-[360px] overflow-hidden border-b lg:border-b-0 lg:border-e border-[#F5EFE6]/10 bg-[#16120E]">
              {storyPhotoRight ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/place-photo?name=${encodeURIComponent(storyPhotoRight.name)}&maxWidthPx=1000`}
                  alt={t.story.districtBadge}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={terraceHeroImg}
                  alt={t.story.districtBadge}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 25vw"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/90 via-[#16120E]/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6 text-[#FAF8F4]">
                <Compass className="w-5 h-5 text-[#D49A56] mb-2" />
                <div
                  dir="ltr"
                  className="font-mono text-xs sm:text-sm tabular-nums leading-relaxed text-[#F5F1EA] text-start"
                >
                  {destination ? (
                    <>
                      <p>{destination.lat.toFixed(4)}° N</p>
                      <p>{destination.lng.toFixed(4)}° E</p>
                    </>
                  ) : (
                    <p>{placeLoading ? '...' : 'Al Mandarah'}</p>
                  )}
                </div>
                <p className="mt-2 inline-block px-2.5 py-1 text-[11px] bg-[#16120E]/70 border border-[#F5F1EA]/20 text-[#E7DEC8]">
                  {t.story.districtBadge}
                </p>
              </div>
            </div>

            {/* Column 3: Story of 7ara + Verified Google Places Capability Tiles */}
            <div className="lg:col-span-3 p-8 sm:p-10 flex flex-col justify-center items-start md:items-center text-start md:text-center border-b md:border-e lg:border-b-0 border-[#F5EFE6]/10 bg-[#221C17]">
              <h2 className="font-display text-3xl sm:text-[2.15rem] font-bold text-[#FAF8F4]">
                {t.story.storyTitle}
              </h2>
              <p className="font-serif-text mt-4 text-sm sm:text-base text-[#C9BEB0] leading-[1.85] max-w-sm">
                {t.story.storyBody}
              </p>

              {verifiedAttributes.length > 0 ? (
                <div className="mt-7 w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {verifiedAttributes.slice(0, 4).map((attr) => (
                    <div
                      key={attr.key}
                      className="flex flex-col items-center text-center gap-2"
                    >
                      <div className="w-11 h-11 border border-[#F5EFE6]/15 bg-[#181411] flex items-center justify-center">
                        {renderAttributeIcon(attr.key)}
                      </div>
                      <span className="text-[11px] font-medium text-[#EAE2D3] leading-tight">
                        {attr.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-xs text-[#9E9180] leading-relaxed">
                  {placeLoading ? t.metrics.checking : t.story.noMenuNote}
                </p>
              )}
            </div>

            {/* Column 4 (End in RTL = Left): Interior/Venue Photograph */}
            <button
              type="button"
              onClick={() => {
                if (galleryPhotos.length > 0) {
                  setLightboxIndex(galleryPhotos.length > 2 ? 2 : 0);
                }
              }}
              aria-label={t.gallery.title}
              className="lg:col-span-3 relative min-h-[280px] lg:min-h-[360px] overflow-hidden bg-[#16120E] group cursor-pointer text-start"
            >
              {storyPhotoLeft ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/place-photo?name=${encodeURIComponent(storyPhotoLeft.name)}&maxWidthPx=1000`}
                  alt={place?.displayName?.text || 'El7ara Cafe'}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <Image
                  src={coffeeStillImg}
                  alt={t.story.captionCoffee}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 25vw"
                />
              )}
              {galleryPhotos.length > 0 && (
                <span className="absolute bottom-3 end-3 p-2 bg-[#16120E]/75 text-[#FAF8F4] opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </span>
              )}
            </button>
          </div>
        </section>

        {/* BAND 3: DEEP ESPRESSO BENTO — REVIEWS, 3-UP PHOTO STRIP & OPENING HOURS */}
        <section className="reveal-block bg-[#16120E] text-[#F5EFE6] border-b border-[#F5EFE6]/10">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
            {/* Column 1 (Start in RTL = Right): Visitor Reviews */}
            <div
              id="reviews"
              className="lg:col-span-3 p-7 sm:p-9 flex flex-col justify-between border-b lg:border-b-0 lg:border-e border-[#F5F1EA]/12"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-[#FAF8F4]">
                  {t.reviews.title}
                </h2>

                {typeof place?.rating === 'number' && (
                  <div className="mt-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono tabular-nums text-3xl font-bold text-[#FAF8F4]">
                        {place.rating.toFixed(1)}
                      </span>
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${place.rating} / 5`}
                      >
                        {[1, 2, 3, 4, 5].map((starNum) => (
                          <Star
                            key={starNum}
                            className={`w-3.5 h-3.5 ${
                              starNum <= Math.round(place.rating!)
                                ? 'text-[#D49A56] fill-[#D49A56]'
                                : 'text-[#5C5048]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {typeof place.userRatingCount === 'number' && (
                      <p className="mt-1 text-xs text-[#B5A897] tabular-nums">
                        {isRtl
                          ? `من ${place.userRatingCount.toLocaleString()} ${t.metrics.reviewsOnGoogle}`
                          : `Based on ${place.userRatingCount.toLocaleString()} ${t.metrics.reviewsOnGoogle}`}
                      </p>
                    )}
                  </div>
                )}

                {placeLoading ? (
                  <div className="mt-6 h-28 bg-[#231D19] animate-pulse" />
                ) : activeReview ? (
                  <div className="mt-6 pt-5 border-t border-[#F5F1EA]/12">
                    <blockquote className="font-serif-text text-sm sm:text-[15px] text-[#EAE2D3] leading-[1.85]">
                      &ldquo;
                      {activeReview.text?.text ||
                        activeReview.originalText?.text ||
                        ''}
                      &rdquo;
                    </blockquote>

                    <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#B5A897]">
                      <div>
                        <p className="font-semibold text-[#FAF8F4]">
                          {activeReview.authorAttribution?.displayName ||
                            t.reviews.defaultAuthor}
                        </p>
                        {activeReview.relativePublishTimeDescription && (
                          <p className="mt-0.5">
                            {activeReview.relativePublishTimeDescription}
                          </p>
                        )}
                      </div>

                      {placeReviews.length > 1 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setReviewIndex(
                                (prev) =>
                                  (prev - 1 + placeReviews.length) %
                                  placeReviews.length
                              )
                            }
                            aria-label={t.gallery.prevPhoto}
                            className="p-1.5 border border-[#F5F1EA]/20 hover:border-[#F5F1EA] text-[#EAE2D3] cursor-pointer"
                          >
                            {isRtl ? (
                              <ChevronRight className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronLeft className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setReviewIndex(
                                (prev) => (prev + 1) % placeReviews.length
                              )
                            }
                            aria-label={t.gallery.nextPhoto}
                            className="p-1.5 border border-[#F5F1EA]/20 hover:border-[#F5F1EA] text-[#EAE2D3] cursor-pointer"
                          >
                            {isRtl ? (
                              <ChevronLeft className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-6 text-xs text-[#B5A897] leading-relaxed">
                    {t.reviews.empty}
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#F5F1EA]/12 flex items-center justify-between gap-3 text-xs">
                <a
                  href={reviewsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#D49A56] hover:underline"
                >
                  <span>{t.reviews.readAll}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={writeReviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B5A897] hover:text-white transition-colors"
                >
                  {t.reviews.writeReview}
                </a>
              </div>
            </div>

            {/* Column 2 (Center): Interactive 3-Up Photo Gallery Strip */}
            <div
              id="gallery"
              className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-between border-b lg:border-b-0 lg:border-e border-[#F5F1EA]/12"
            >
              {placeLoading ? (
                <div className="grid grid-cols-3 gap-3 flex-1">
                  {[0, 1, 2].map((n) => (
                    <div
                      key={n}
                      className="aspect-[4/4.4] bg-[#231D19] animate-pulse"
                    />
                  ))}
                </div>
              ) : visibleGallerySlice.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 sm:gap-3.5 items-stretch">
                  {visibleGallerySlice.map(({ photo, realIndex }) => (
                    <button
                      key={`${photo.name}-${realIndex}`}
                      type="button"
                      onClick={() => setLightboxIndex(realIndex)}
                      aria-label={`${t.gallery.figPrefix} ${toArabicOrdinal(realIndex + 1, locale)}`}
                      className="relative w-full aspect-[4/4.3] overflow-hidden border border-[#F5F1EA]/12 bg-[#231D19] group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D49A56]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/place-photo?name=${encodeURIComponent(photo.name)}&maxWidthPx=900`}
                        alt={`${place?.displayName?.text || 'El7ara Cafe'} — ${realIndex + 1}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute bottom-2.5 end-2.5 p-1.5 bg-[#16120E]/80 text-[#FAF8F4] opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="relative aspect-[4/3] overflow-hidden border border-[#F5F1EA]/12">
                    <Image
                      src={terraceHeroImg}
                      alt={t.gallery.subtitleEmpty}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 25vw"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden border border-[#F5F1EA]/12">
                    <Image
                      src={coffeeStillImg}
                      alt={t.story.captionCoffee}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 25vw"
                    />
                  </div>
                </div>
              )}

              {/* Bottom Controls Row (Counter + Stepper | Gallery Title + Credit) */}
              <div className="mt-5 pt-4 border-t border-[#F5F1EA]/12 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#FAF8F4]">
                    {t.gallery.title}
                  </h2>
                  {activeGalleryPhoto?.authorAttributions?.[0]?.displayName && (
                    <span className="text-xs text-[#9E9180] truncate max-w-[180px]">
                      {t.gallery.photoBy}{' '}
                      {activeGalleryPhoto.authorAttributions[0].displayName}
                    </span>
                  )}
                </div>

                {galleryPhotos.length > 0 && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryOffset(
                          (prev) =>
                            (prev - 1 + galleryPhotos.length) %
                            galleryPhotos.length
                        )
                      }
                      aria-label={t.gallery.prevPhoto}
                      className="p-1.5 text-[#C7BBA8] hover:text-white transition-colors cursor-pointer"
                    >
                      {isRtl ? (
                        <ArrowRight className="w-4 h-4" />
                      ) : (
                        <ArrowLeft className="w-4 h-4" />
                      )}
                    </button>

                    <span
                      dir="ltr"
                      className="font-mono tabular-nums text-xs text-[#D6C7B2]"
                    >
                      {(galleryOffset % galleryPhotos.length) + 1} /{' '}
                      {galleryPhotos.length}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setGalleryOffset(
                          (prev) => (prev + 1) % galleryPhotos.length
                        )
                      }
                      aria-label={t.gallery.nextPhoto}
                      className="p-1.5 text-[#C7BBA8] hover:text-white transition-colors cursor-pointer"
                    >
                      {isRtl ? (
                        <ArrowLeft className="w-4 h-4" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Column 3 (End in RTL = Left): Weekly Opening Hours */}
            <div className="lg:col-span-3 p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold text-[#FAF8F4]">
                    {t.hours.title}
                  </h2>
                  <span className="text-xs text-[#D49A56]">
                    {placeLoading ? t.metrics.checking : openStatusText}
                  </span>
                </div>

                {openingHours?.weekdayDescriptions &&
                openingHours.weekdayDescriptions.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[#F5F1EA]/10 text-xs sm:text-sm">
                    {openingHours.weekdayDescriptions.map((line) => {
                      const colonIdx = line.indexOf(':');
                      const day =
                        colonIdx > -1 ? line.slice(0, colonIdx) : line;
                      const hours =
                        colonIdx > -1 ? line.slice(colonIdx + 1).trim() : '';
                      return (
                        <li
                          key={line}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <span className="font-medium text-[#FAF8F4]">
                            {day}
                          </span>
                          <span
                            dir="auto"
                            className="font-sans tabular-nums text-xs text-[#C7BBA8] text-end"
                          >
                            {hours}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-6 text-xs text-[#B5A897] leading-relaxed">
                    {placeLoading ? t.metrics.checking : t.hours.missing}
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#F5F1EA]/12 flex items-center justify-between text-xs">
                <a
                  href={googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#D49A56] hover:underline"
                >
                  <span>{t.hero.ctaMaps}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* BAND 4: SMOKED WALNUT LOCATION DETAILS, COFFEE VISUAL PANEL & DARK INTERACTIVE MAP */}
        <section
          id="map-explorer"
          className="reveal-block bg-[#1D1814] border-b border-[#F5EFE6]/10"
        >
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Column 1 (Start in RTL = Right): Portrait Coffee Still-Life Accent */}
            <div className="hidden lg:block lg:col-span-2 relative min-h-[460px] overflow-hidden border-e border-[#F5EFE6]/10 bg-[#16120E]">
              <Image
                src={coffeeStillImg}
                alt={t.story.captionCoffee}
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
                sizes="18vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/90 via-[#16120E]/20 to-transparent" />
              <p className="absolute inset-x-4 bottom-6 font-display text-lg text-[#FAF8F4] text-center leading-snug">
                {t.story.captionCoffee}
              </p>
            </div>

            {/* Column 2 (Middle): Verified Location Details & Direct Google Maps Button */}
            <div className="lg:col-span-4 p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-6 border-b lg:border-b-0 lg:border-e border-[#F5EFE6]/10">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF8F4]">
                  {t.mapSection.title}
                </h2>
                <p className="font-serif-text mt-2.5 text-sm sm:text-base text-[#C9BEB0] leading-[1.8]">
                  {t.mapSection.subtitle}
                </p>
              </div>

              <dl className="border-t border-[#F5EFE6]/12 divide-y divide-[#F5EFE6]/12 text-sm">
                <div className="py-3.5 space-y-1">
                  <dt className="text-xs text-[#9E9180]">
                    {t.mapSection.addressLabel}
                  </dt>
                  <dd className="font-medium text-[#FAF8F4] leading-relaxed">
                    {formatCleanAddress(
                      place?.formattedAddress,
                      t.footer.addressFallback
                    )}
                  </dd>
                </div>

                {destination && (
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-xs text-[#9E9180]">
                      {t.mapSection.coordsLabel}
                    </dt>
                    <dd
                      dir="ltr"
                      className="font-mono text-xs sm:text-sm tabular-nums text-[#EAE2D3]"
                    >
                      {destination.lat.toFixed(5)}, {destination.lng.toFixed(5)}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Single High-Contrast Google Maps Launch Button */}
              <div className="space-y-3">
                <a
                  href={directionsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-sm bg-[#E8DFD1] text-[#14110E] hover:bg-white transition-colors text-sm font-semibold inline-flex items-center justify-center gap-2.5"
                >
                  <Navigation className="w-4 h-4 text-[#8B5A2B]" />
                  <span>{t.mapSection.openInGoogleMapsCta}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                {verifiedPhone && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${verifiedPhone}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-sm text-xs font-medium border border-[#F5EFE6]/25 text-[#F5EFE6] hover:bg-[#28211C] transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{t.mapSection.callVenue}</span>
                    </a>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-sm text-xs font-medium border border-[#F5EFE6]/25 text-[#F5EFE6] hover:bg-[#28211C] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{t.mapSection.whatsappVenue}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Column 3 (End in RTL = Left): Responsive Dark Map Screenshots Linking to Google Maps */}
            <div className="lg:col-span-6 p-5 sm:p-8 flex items-center">
              <div className="w-full border border-[#F5EFE6]/15 bg-[#16120E] shadow-sm overflow-hidden">
                <a
                  href={directionsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.mapSection.openInGoogleMapsCta}
                  className="block relative w-full aspect-[326/311] md:aspect-[822/507] overflow-hidden bg-[#16120E] group"
                >
                  {/* Mobile Map Preview */}
                  <Image
                    src="/assets/aistudio/image_4ee36f7f.png"
                    alt={
                      place?.displayName?.text
                        ? `${place.displayName.text} — ${t.story.districtBadge}`
                        : `El7ara Cafe — ${t.story.districtBadge}`
                    }
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover object-center md:hidden transition-transform duration-500 group-hover:scale-[1.015]"
                    sizes="100vw"
                  />
                  {/* Desktop Map Preview */}
                  <Image
                    src="/assets/aistudio/image_f466480c.png"
                    alt={
                      place?.displayName?.text
                        ? `${place.displayName.text} — ${t.story.districtBadge}`
                        : `El7ara Cafe — ${t.story.districtBadge}`
                    }
                    fill
                    referrerPolicy="no-referrer"
                    className="hidden md:block object-cover object-center transition-transform duration-500 group-hover:scale-[1.015]"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </a>

                {/* Docked Clean Map Footer Bar */}
                <div className="bg-[#16120E] border-t border-[#F5EFE6]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#C7BBA8]">
                    {t.mapSection.mapBarCaption}
                  </span>

                  <a
                    href={directionsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D49A56] hover:underline whitespace-nowrap"
                  >
                    <span>{t.hero.ctaMaps}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* BAND 5: DEEP ESPRESSO FOOTER */}
      <footer className="bg-[#120F0C] text-[#F5EFE6] border-t border-[#F5EFE6]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            <div className="flex flex-col items-center">
              <span className="font-display text-2xl sm:text-3xl font-bold leading-none text-[#FAF8F4]">
                {t.brandWordmark}
              </span>
              <span
                dir="ltr"
                className="mt-1 font-mono text-[9px] tracking-[0.34em] text-[#B5A897] uppercase"
              >
                {t.brandSub}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:block h-8 w-px bg-[#F5F1EA]/15"
            />

            <div className="space-y-1 text-xs text-[#C7BBA8]">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D49A56] shrink-0" />
                <span>
                  {formatCleanAddress(
                    place?.formattedAddress,
                    t.footer.addressFallback
                  )}
                </span>
              </p>
              {verifiedPhone && (
                <p>
                  <a
                    href={`tel:${verifiedPhone}`}
                    className="inline-flex items-center gap-1.5 text-[#D49A56] hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span dir="ltr">{verifiedPhone}</span>
                  </a>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-[#B5A897]">
            <a
              href={googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              {t.footer.mapsPin}
            </a>
            <span aria-hidden="true" className="text-[#F5F1EA]/25">
              |
            </span>
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              {t.footer.mapsTerms}
            </a>
            <span aria-hidden="true" className="text-[#F5F1EA]/25">
              |
            </span>
            <button
              type="button"
              onClick={() =>
                handleLanguageChange(locale === 'ar' ? 'en' : 'ar')
              }
              className="hover:text-white transition-colors cursor-pointer"
            >
              {locale === 'ar' ? 'English' : 'العربية'}
            </button>
          </div>
        </div>
      </footer>

      {/* Authentic Gallery Lightbox Modal */}
      {lightboxIndex !== null && galleryPhotos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.gallery.title}
          className="fixed inset-0 z-50 bg-[#16120E]/95 text-[#FAF8F4] flex flex-col justify-between p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono tabular-nums text-xs sm:text-sm text-[#D6C7B2]">
              {t.gallery.figPrefix}{' '}
              {toArabicOrdinal(lightboxIndex + 1, locale)} /{' '}
              {toArabicOrdinal(galleryPhotos.length, locale)}
            </span>

            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t.gallery.closeLightbox}
              className="p-2 border border-[#F5F1EA]/25 hover:border-[#F5F1EA] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {galleryPhotos.length > 1 && (
              <button
                type="button"
                aria-label={t.gallery.prevPhoto}
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryPhotos.length) %
                      galleryPhotos.length
                  )
                }
                className="p-3 border border-[#F5F1EA]/25 hover:border-[#F5F1EA] bg-[#16120E]/70 cursor-pointer shrink-0"
              >
                {isRtl ? (
                  <ArrowRight className="w-5 h-5" />
                ) : (
                  <ArrowLeft className="w-5 h-5" />
                )}
              </button>
            )}

            <div className="relative max-w-5xl max-h-[75vh] mx-4 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/place-photo?name=${encodeURIComponent(
                  galleryPhotos[lightboxIndex].name
                )}&maxWidthPx=1600`}
                alt={`${place?.displayName?.text || 'El7ara Cafe'} — ${
                  lightboxIndex + 1
                }`}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain border border-[#F5F1EA]/15"
              />
            </div>

            {galleryPhotos.length > 1 && (
              <button
                type="button"
                aria-label={t.gallery.nextPhoto}
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % galleryPhotos.length)
                }
                className="p-3 border border-[#F5F1EA]/25 hover:border-[#F5F1EA] bg-[#16120E]/70 cursor-pointer shrink-0"
              >
                {isRtl ? (
                  <ArrowLeft className="w-5 h-5" />
                ) : (
                  <ArrowRight className="w-5 h-5" />
                )}
              </button>
            )}
          </div>

          <div
            className="text-center text-xs text-[#C7BBA8]"
            onClick={(e) => e.stopPropagation()}
          >
            {galleryPhotos[lightboxIndex].authorAttributions?.[0]
              ?.displayName && (
              <span>
                {t.gallery.photoBy}{' '}
                {galleryPhotos[lightboxIndex].authorAttributions[0].displayName}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function El7araBrandExperience() {
  const [locale, setLocale] = useState<Locale>('ar');

  const handleSelectLocale = useCallback((next: Locale) => {
    setLocale(next);
  }, []);

  return (
    <El7araBrandWorkspace
      locale={locale}
      onSelectLocale={handleSelectLocale}
    />
  );
}
