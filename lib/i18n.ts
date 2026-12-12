export type Locale = 'ar' | 'en';

export interface CopyBundle {
  brandWordmark: string;
  brandSub: string;
  nav: {
    story: string;
    gallery: string;
    reviews: string;
    map: string;
  };
  hero: {
    statementFallback: string;
    ctaPrimary: string;
    ctaMaps: string;
    discoverLabel: string;
    switchLangAr: string;
    switchLangEn: string;
  };
  metrics: {
    openNow: string;
    closedNow: string;
    operational: string;
    checking: string;
    reviewsOnGoogle: string;
    listedOnMaps: string;
  };
  story: {
    heartKicker: string;
    heartBody: string;
    districtBadge: string;
    storyTitle: string;
    storyBody: string;
    noMenuNote: string;
    captionCoffee: string;
    attributes: {
      servesCoffee: { label: string };
      servesBreakfast: { label: string };
      servesDessert: { label: string };
      dineIn: { label: string };
      outdoorSeating: { label: string };
      takeout: { label: string };
      goodForGroups: { label: string };
      reservable: { label: string };
    };
  };
  hours: {
    title: string;
    missing: string;
  };
  gallery: {
    title: string;
    subtitleEmpty: string;
    photoBy: string;
    closeLightbox: string;
    prevPhoto: string;
    nextPhoto: string;
    figPrefix: string;
  };
  reviews: {
    title: string;
    readAll: string;
    writeReview: string;
    empty: string;
    defaultAuthor: string;
  };
  mapSection: {
    title: string;
    subtitle: string;
    addressLabel: string;
    coordsLabel: string;
    openInGoogleMapsCta: string;
    mapBarCaption: string;
    retry: string;
    emptyMap: string;
    callVenue: string;
    whatsappVenue: string;
  };
  footer: {
    addressFallback: string;
    mapsPin: string;
    mapsTerms: string;
  };
}

export const COPY: Record<Locale, CopyBundle> = {
  ar: {
    brandWordmark: 'الحارةُ',
    brandSub: '7ARA',
    nav: {
      story: 'المكان',
      gallery: 'الصور',
      reviews: 'التقييمات',
      map: 'الموقع',
    },
    hero: {
      statementFallback: 'قهوتك في قلب المندرة.',
      ctaPrimary: 'الموقع على خرائط Google',
      ctaMaps: 'خرائط Google',
      discoverLabel: 'اكتشف الحارة',
      switchLangAr: 'عربي',
      switchLangEn: 'EN',
    },
    metrics: {
      openNow: 'مفتوح الآن',
      closedNow: 'مغلق حالياً',
      operational: 'يعمل الآن',
      checking: 'جارٍ التحقق...',
      reviewsOnGoogle: 'تقييم على Google',
      listedOnMaps: 'مدرج على خرائط جوجل',
    },
    story: {
      heartKicker: 'من قلب المندرة',
      heartBody:
        'في المندرة بحري، يجتمع هدوء الساحل الإسكندري مع دفء الضيافة اليومية على بُعد خطوات من الكورنيش.',
      districtBadge: 'المندرة بحري - الإسكندرية',
      storyTitle: 'قصة الحارة',
      storyBody:
        'في قلب المندرة، يقدّم مقهى الحارة مساحة هادئة للقاء الأصدقاء واحتساء القهوة في أجواء سكندرية أصيلة.',
      noMenuNote:
        'الخصائص المعروضة مأخوذة مباشرة من بطاقة المكان الرسمية على خرائط جوجل.',
      captionCoffee: 'قهوة في قلب المندرة',
      attributes: {
        servesCoffee: { label: 'مشروبات وقهوة' },
        servesBreakfast: { label: 'فطور صباحي' },
        servesDessert: { label: 'حلويات ومخبوزات' },
        dineIn: { label: 'تناول داخلي' },
        outdoorSeating: { label: 'جلسات خارجية' },
        takeout: { label: 'تيك أواي' },
        goodForGroups: { label: 'ملائم للمجموعات' },
        reservable: { label: 'حجز مسبق' },
      },
    },
    hours: {
      title: 'مواعيد العمل',
      missing: 'ساعات العمل غير مدرجة حالياً في استجابة خرائط جوجل الرسمية.',
    },
    gallery: {
      title: 'معرض الصور',
      subtitleEmpty: 'دراسة بصرية لمقهى الحارة في المندرة بحري.',
      photoBy: 'تصوير:',
      closeLightbox: 'إغلاق العرض',
      prevPhoto: 'الصورة السابقة',
      nextPhoto: 'الصورة التالية',
      figPrefix: 'لقطة',
    },
    reviews: {
      title: 'تقييمات الزوار',
      readAll: 'قراءة المزيد على Google',
      writeReview: 'أضف تقييمك',
      empty:
        'اطّلع على تقييمات وانطباعات الزوار الكاملة مباشرة عبر بطاقة الحارة على خرائط جوجل.',
      defaultAuthor: 'زائر خرائط جوجل',
    },
    mapSection: {
      title: 'موقع الحارة',
      subtitle: 'المندرة بحري، الإسكندرية — افتح الموقع مباشرة على خرائط Google للوصول السريع.',
      addressLabel: 'العنوان',
      coordsLabel: 'الإحداثيات',
      openInGoogleMapsCta: 'افتح الموقع على خرائط Google',
      mapBarCaption: 'دبوس مقهى الحارة الموثّق · المندرة بحري',
      retry: 'إعادة المحاولة',
      emptyMap: 'تعذّر تحميل إحداثيات الموقع حالياً.',
      callVenue: 'اضغط للاتصال',
      whatsappVenue: 'واتساب',
    },
    footer: {
      addressFallback: 'المندرة بحري، قسم ثان المنتزه، الإسكندرية',
      mapsPin: 'خرائط Google',
      mapsTerms: 'شروط الاستخدام',
    },
  },
  en: {
    brandWordmark: 'El7ara',
    brandSub: '7ARA',
    nav: {
      story: 'Place',
      gallery: 'Gallery',
      reviews: 'Reviews',
      map: 'Location',
    },
    hero: {
      statementFallback: 'Your coffee corner in Al Mandarah.',
      ctaPrimary: 'Open in Google Maps',
      ctaMaps: 'Google Maps',
      discoverLabel: 'Explore 7ara',
      switchLangAr: 'عربي',
      switchLangEn: 'EN',
    },
    metrics: {
      openNow: 'Open now',
      closedNow: 'Closed now',
      operational: 'Operational',
      checking: 'Checking...',
      reviewsOnGoogle: 'reviews on Google',
      listedOnMaps: 'Listed on Google Maps',
    },
    story: {
      heartKicker: 'Heart of Al Mandarah',
      heartBody:
        'In Al Mandarah Bahri, Alexandria’s coastal calm meets warm hospitality steps away from the Corniche.',
      districtBadge: 'Al Mandarah Bahri · Alexandria',
      storyTitle: 'Story of 7ara',
      storyBody:
        'In the heart of Al Mandarah, El7ara Cafe is a calm gathering spot for good coffee and unhurried coastal evenings.',
      noMenuNote:
        'Hospitality attributes reflect verified Google Places metadata only.',
      captionCoffee: 'Coffee in Al Mandarah',
      attributes: {
        servesCoffee: { label: 'Coffee & Drinks' },
        servesBreakfast: { label: 'Breakfast' },
        servesDessert: { label: 'Desserts' },
        dineIn: { label: 'Dine-In' },
        outdoorSeating: { label: 'Outdoor Seating' },
        takeout: { label: 'Takeout' },
        goodForGroups: { label: 'Group Friendly' },
        reservable: { label: 'Reservable' },
      },
    },
    hours: {
      title: 'Opening Hours',
      missing:
        'Weekly opening hours are not currently published in Google Places.',
    },
    gallery: {
      title: 'Photo Gallery',
      subtitleEmpty: 'Architectural study of El7ara Cafe in Al Mandarah.',
      photoBy: 'Photo by',
      closeLightbox: 'Close viewer',
      prevPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
      figPrefix: 'Fig.',
    },
    reviews: {
      title: 'Visitor Reviews',
      readAll: 'Read more on Google',
      writeReview: 'Write a review',
      empty:
        'Explore verified visitor impressions and ratings directly on the El7ara Cafe Google Maps listing.',
      defaultAuthor: 'Google Maps Visitor',
    },
    mapSection: {
      title: 'Location',
      subtitle:
        'Al Mandarah Bahri, Alexandria — tap below to open El7ara Cafe directly in Google Maps.',
      addressLabel: 'Address',
      coordsLabel: 'Coordinates',
      openInGoogleMapsCta: 'Open El7ara in Google Maps',
      mapBarCaption: 'Verified Google Maps Pin · Al Mandarah Bahri',
      retry: 'Retry',
      emptyMap: 'Unable to load location coordinates.',
      callVenue: 'Call Cafe',
      whatsappVenue: 'WhatsApp',
    },
    footer: {
      addressFallback: 'Al Mandarah Bahri, Montaza 2, Alexandria',
      mapsPin: 'Google Maps',
      mapsTerms: 'Terms of Use',
    },
  },
};
