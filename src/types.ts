export type Language = 'en' | 'bn';

export type PageId =
  | 'home'
  | 'about'
  | 'dashboard'
  | 'hercycle'
  | 'herlearn'
  | 'hercare'
  | 'herpharmacy'
  | 'herwash'
  | 'herhealth'
  | 'heremergency'
  | 'herbusiness'
  | 'circular'
  | 'companion'
  | 'contact'
  | 'privacy';

export type ProductCategory =
  | 'sanitary-pads'
  | 'pantyliners'
  | 'tampons'
  | 'menstrual-cups'
  | 'period-underwear'
  | 'reusable-pads'
  | 'intimate-hygiene'
  | 'personal-care'
  | 'pregnancy-postpartum'
  | 'eco-friendly'
  | 'disposal-bags'
  | 'kits-bundles'
  | (string & {});

export interface CategoryMeta {
  id: string;
  labelEn: string;
  labelBn: string;
  descEn: string;
  descBn: string;
  custom?: boolean;
}

export interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface HygieneProduct {
  id: string;
  brand: string;
  manufacturer: string;
  name: string;
  nameBn: string;
  category: ProductCategory;
  packSize: string;
  variant: string;
  priceBdt: number;
  sellerId?: string;
  sellerName: string;
  sellerPhone: string;
  verifiedSeller?: boolean;
  stockStatus: 'in-stock' | 'low-stock' | 'out-of-stock';
  stockCount?: number;
  lastUpdated: string;
  createdAt?: string;
  description: string;
  descriptionBn: string;
  flowLevel: 'Light' | 'Regular' | 'Heavy' | 'Overnight' | 'All Flows';
  reusable: boolean;
  imageUrl?: string;
  galleryImages?: string[];
  listingSource: 'demo-market-reference' | 'seller-listed' | 'admin-listed';
  approvalStatus?: 'draft' | 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  isDemo?: boolean;
  reviews?: ProductReview[];
  specs: {
    absorbentType: string;
    wings: string;
    skinNote: string;
  };
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryArea: string;
  deliveryAddress: string;
  items: Array<{
    productId: string;
    name: string;
    brand: string;
    quantity: number;
    priceBdt: number;
  }>;
  subtotalBdt?: number;
  deliveryFeeBdt?: number;
  totalBdt: number;
  status: 'demo-placed' | 'acknowledged' | 'fulfilled';
  note?: string;
}

export interface SellerProfile {
  id: string;
  businessName: string;
  ownerName: string;
  district: string;
  phone: string;
  focusCategory: string;
  story: string;
  logoUrl?: string;
  websiteOrSocial?: string;
  verifiedPartner: boolean;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export interface SellerInquiry {
  id: string;
  createdAt: string;
  targetName: string;
  productName?: string;
  senderName: string;
  senderPhone: string;
  message: string;
  type: 'seller-inquiry' | 'support-contact' | 'circular-partner';
}

export interface CycleLogEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  durationDays: number;
  flowIntensity: 'light' | 'moderate' | 'heavy';
  notes?: string;
}

export interface CycleSettings {
  lastPeriodStart: string; // YYYY-MM-DD
  cycleLength: number;
  periodDuration: number;
  preferredReminderTime: string; // HH:mm
  reminderDaysBefore: number;
  onExpectedDateReminder: boolean;
  customReminderNote: string;
  localRemindersEnabled: boolean;
  sharePeriodRemindersEnabled: boolean; // Always OFF by default
  selectedShareContactId: string | null;
  history: CycleLogEntry[];
}

export interface TrustedContact {
  id: string;
  name: string;
  relation: string;
  countryCode: string; // e.g. "+880"
  phone: string;
  note?: string;
  isEmergencyActive: boolean;
  allowCallShortcut: boolean;
  allowSmsShortcut: boolean;
  receivePeriodReminder: boolean;
  reminderTiming: '2-days-before' | '1-day-before' | 'on-date';
  reminderTopic: 'expected-soon' | 'approaching-prep' | 'started-today' | 'custom';
  customMessage: string;
}

export interface EmergencySettings {
  emergencyFeatureEnabled: boolean;
  allowLocationInSosDefault: boolean; // Always false by default
  defaultEmergencyMessage: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PlaceResultItem {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  openNow?: boolean;
  openingHoursText?: string[];
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  directionsUri?: string;
  primaryType?: string;
  hasRestroom?: boolean;
  wheelchairAccessible?: boolean;
  distanceKm?: number;
  verificationType: 'live-google-places' | 'verified-directory' | 'demo-reference';
}

export interface WashroomReview {
  id: string;
  placeId: string;
  placeName: string;
  area: string;
  cleanliness: 1 | 2 | 3 | 4 | 5;
  waterAvailable: boolean;
  sanitaryBinAvailable: boolean;
  womenFriendly: boolean;
  comment: string;
  verifiedAt: string;
}

export interface LearnArticle {
  id: string;
  category: 'cycle-basics' | 'hygiene-safety' | 'product-guide' | 'myth-vs-fact' | 'wellness';
  readMinutes: number;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  bodyEn: string[];
  bodyBn: string[];
  sourceNote: string;
}
