import {
  BrandItem,
  CustomerReview,
  HealthConcern,
  LocalizedText,
  OfferSlide,
} from '../types/pharmacy';

export const ANNOUNCEMENTS: LocalizedText[] = [
  {
    en: 'Express 2-hour pharmacy delivery in Cairo & Giza · Free shipping over 750 EGP',
    ar: 'توصيل صيدلي سريع خلال ساعتين بالقاهرة والجيزة · شحن مجاني للطلبات فوق ٧٥٠ ج.م',
  },
  {
    en: 'Use code NABAT15 for 15% off your first dermatologist skincare order',
    ar: 'استخدم كود NABAT15 لخصم ١٥٪ على أول طلب لمنتجات العناية بالبشرة',
  },
  {
    en: '100% authentic EDA-registered products · Free licensed pharmacist consultation',
    ar: 'منتجات أصلية ١٠٠٪ مسجلة بهيئة الدواء · استشارة مجانية مع صيدلي مرخص',
  },
];

export const OFFER_SLIDES: OfferSlide[] = [
  {
    id: 'offer-glow',
    kicker: { en: 'Seasonal Clinical Edit', ar: 'تشكيلة الموسم الطبية' },
    title: {
      en: 'Up to 25% off Hyaluronic & SPF Protection',
      ar: 'خصم حتى ٢٥٪ على سيرومات الهيالورونيك وواقي الشمس',
    },
    subtitle: {
      en: 'Rebuild your skin barrier with dermatologist-recommended French & botanical formulas.',
      ar: 'جددي حاجز البشرة بتركيبات فرنسية ونباتية موصى بها من أطباء الجلدية.',
    },
    ctaText: { en: 'Explore Skin Care', ar: 'تسوقي العناية بالبشرة' },
    targetCategoryId: 'skin-care',
    image: '/src/assets/images/offer_banner_glow_1795621987759.jpg',
    theme: 'mint',
  },
  {
    id: 'offer-immunity',
    kicker: { en: 'Daily Vitality Ritual', ar: 'روتين المناعة والحيوية' },
    title: {
      en: 'Buy 2 Supplements, Save 20% Instantly',
      ar: 'اشترِ مكمّلين واحصل على خصم ٢٠٪ فوراً',
    },
    subtitle: {
      en: 'Wild-caught Omega-3, Vitamin D3, and Marine Collagen curated for full-family absorption.',
      ar: 'أوميجا ٣، فيتامين د٣، وكولاجين بحري عالي الامتصاص لصحة جميع أفراد الأسرة.',
    },
    ctaText: { en: 'Shop Vitamins', ar: 'تصفح الفيتامينات' },
    targetCategoryId: 'vitamins-supplements',
    image: '/src/assets/images/cat_vitamins_1795621950206.jpg',
    theme: 'dark',
  },
  {
    id: 'offer-baby',
    kicker: { en: 'Gentle Pediatric Care', ar: 'عناية فائقة بطفلك' },
    title: {
      en: 'Mom & Baby Essentials Bundle Deals',
      ar: 'عروض باقات الأم والطفل الآمنة',
    },
    subtitle: {
      en: 'Fragrance-free washes, barrier diaper creams, and organic feeding care.',
      ar: 'غسولات خالية من العطور، كريمات الحفاضات، ومستلزمات الرضاعة الطبيعية.',
    },
    ctaText: { en: 'Visit Mom & Baby', ar: 'قسم الأم والطفل' },
    targetCategoryId: 'mom-baby',
    image: '/src/assets/images/cat_mom_baby_1795621949306.jpg',
    theme: 'gold',
  },
];

export const HEALTH_CONCERNS: HealthConcern[] = [
  { id: 'acne', label: { en: 'Acne & Blemishes', ar: 'الحبوب والمسام' }, categoryId: 'skin-care' },
  { id: 'hair-loss', label: { en: 'Hair Loss', ar: 'تساقط الشعر' }, categoryId: 'hair-care' },
  { id: 'dry-skin', label: { en: 'Dry & Sensitive Skin', ar: 'البشرة الجافة والحساسة' }, categoryId: 'skin-care' },
  { id: 'baby-rash', label: { en: 'Baby Diaper Rash', ar: 'التهاب الحفاضات' }, categoryId: 'mom-baby' },
  { id: 'sensitive-teeth', label: { en: 'Sensitive Teeth', ar: 'حساسية الأسنان' }, categoryId: 'oral-dental' },
  { id: 'sun-care', label: { en: 'Sun & Pigmentation', ar: 'البقع والحماية من الشمس' }, categoryId: 'skin-care' },
  { id: 'immunity', label: { en: 'Immunity & Energy', ar: 'المناعة والطاقة' }, categoryId: 'vitamins-supplements' },
  { id: 'pain-fever', label: { en: 'Pain & Cold Relief', ar: 'الصداع ونزلات البرد' }, categoryId: 'medicines-otc' },
];

export const TRUSTED_BRANDS: BrandItem[] = [
  { id: 'lrp', name: 'LA ROCHE-POSAY', origin: 'France' },
  { id: 'cerave', name: 'CeraVe', origin: 'Dermatological' },
  { id: 'vichy', name: 'VICHY', origin: 'Laboratoires' },
  { id: 'bioderma', name: 'BIODERMA', origin: 'NAOS' },
  { id: 'mustela', name: 'Mustela', origin: 'Pediatric' },
  { id: 'kerastase', name: 'KÉRASTASE', origin: 'Paris' },
  { id: 'solgar', name: 'SOLGAR', origin: 'Since 1947' },
  { id: 'oralb', name: 'Oral-B', origin: 'Clinical' },
  { id: 'omron', name: 'OMRON', origin: 'Healthcare' },
  { id: 'eucerin', name: 'Eucerin', origin: 'Medical Skin' },
];

export const WHY_CHOOSE_STATS = [
  {
    id: 'products',
    target: 12500,
    suffix: '+',
    label: { en: 'Authentic Products', ar: 'منتج أصلي مضمون' },
    detail: { en: 'Direct from authorized distributors', ar: 'مباشرة من الوكلاء المعتمدين' },
  },
  {
    id: 'customers',
    target: 185,
    suffix: 'K+',
    label: { en: 'Happy Customers', ar: 'عميل يثق بنا' },
    detail: { en: '4.9/5 average verified delivery rating', ar: 'تقييم ٤.٩ من ٥ لخدمة التوصيل' },
  },
  {
    id: 'delivery',
    target: 2,
    suffix: ' hrs',
    arSuffix: ' ساعة',
    label: { en: 'Express Delivery', ar: 'توصيل صيدلي فوري' },
    detail: { en: 'Temperature-controlled pharmacy couriers', ar: 'توصيل مبرد يحفظ فاعلية الدواء' },
  },
  {
    id: 'pharmacists',
    target: 24,
    suffix: '/7',
    label: { en: 'Pharmacist Care', ar: 'رعاية صيدلانية' },
    detail: { en: 'Licensed clinical advisors always online', ar: 'صيادلة مرخصون للاستشارة في أي وقت' },
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: { en: 'Nourhan El-Sayed', ar: 'نورهان السيد' },
    city: { en: 'New Cairo', ar: 'القاهرة الجديدة' },
    rating: 5,
    productName: { en: 'Invisible Fluid SPF 50+ Sunscreen', ar: 'واقي شمس سائل غير مرئي SPF 50+' },
    productId: 'skin-4',
    quote: {
      en: 'Arrived in 90 minutes in chilled packaging with sealed batch verification. Zero white cast under makeup.',
      ar: 'وصلني الطلب في ٩٠ دقيقة بتغليف مبرد ومحكم، والواقي خفيف جداً ولا يترك أي أثر أبيض تحت المكياج.',
    },
  },
  {
    id: 'rev-2',
    name: { en: 'Dr. Karim Mansour', ar: 'د. كريم منصور' },
    city: { en: 'Maadi, Cairo', ar: 'المعادي، القاهرة' },
    rating: 5,
    productName: { en: 'Digital Upper-Arm BP Monitor Pro', ar: 'جهاز قياس الضغط الرقمي الاحترافي' },
    productId: 'med-1',
    quote: {
      en: 'Checked calibration against our clinic sphygmomanometer — spot on. Clear screen and quiet inflation for my parents.',
      ar: 'قارنت قراءته بجهاز العيادة وكانت دقيقة تماماً. شاشته واضحة جداً ومريح لكبار السن في المنزل.',
    },
  },
  {
    id: 'rev-3',
    name: { en: 'Salma Hassan', ar: 'سلمى حسن' },
    city: { en: 'Sheikh Zayed', ar: 'الشيخ زايد' },
    rating: 5,
    productName: { en: 'Marine Collagen Peptides 350g', ar: 'ببتيدات الكولاجين البحري ٣٥٠ جم' },
    productId: 'vit-4',
    quote: {
      en: 'The Product Finder quiz recommended this with Hyaluronic Serum and my skin elasticity transformed in 4 weeks.',
      ar: 'اختبار تحديد المنتج رشح لي الكولاجين مع سيروم الهيالورونيك، ولاحظت فرقاً واضحاً في نضارة بشرتي خلال ٤ أسابيع.',
    },
  },
  {
    id: 'rev-4',
    name: { en: 'Yasmine Tarek', ar: 'ياسمين طارق' },
    city: { en: 'Alexandria', ar: 'الإسكندرية' },
    rating: 5,
    productName: { en: 'Gentle Botanical Baby Hair & Body Wash', ar: 'غسول أطفال نباتي لطيف للشعر والجسم' },
    productId: 'baby-5',
    quote: {
      en: 'Finally a pharmacy app where every ingredient list is transparent and pediatrician notes are easy to read.',
      ar: 'أخيراً تطبيق صيدلية يعرض المكونات بشفافية تامة مع إرشادات واضحة لسلامة الأطفال.',
    },
  },
];
