import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_BD_PRODUCTS, MARKETPLACE_CATEGORIES } from '../data/bangladeshData';
import type {
  CartItem,
  CategoryMeta,
  CycleLogEntry,
  CycleSettings,
  DemoOrder,
  EmergencySettings,
  HygieneProduct,
  Language,
  PageId,
  ProductReview,
  SellerInquiry,
  SellerProfile,
  TrustedContact,
  WashroomReview,
} from '../types';
import { useUserLocation } from '../hooks/useUserLocation';

const STORAGE_KEYS = {
  lang: 'herora_lang_v1',
  cycle: 'herora_cycle_private_v1',
  contacts: 'herora_contacts_private_v1',
  emergency: 'herora_emergency_private_v1',
  cart: 'herora_cart_v1',
  savedArticles: 'herora_offline_articles_v1',
  adminToken: 'herora_admin_token_v1',
  lastNotified: 'herora_cycle_notified_v1',
};

const DEFAULT_CYCLE: CycleSettings = {
  lastPeriodStart: '',
  cycleLength: 28,
  periodDuration: 5,
  preferredReminderTime: '09:00',
  reminderDaysBefore: 2,
  onExpectedDateReminder: true,
  customReminderNote: '',
  localRemindersEnabled: false,
  sharePeriodRemindersEnabled: false,
  selectedShareContactId: null,
  history: [],
};

const DEFAULT_EMERGENCY: EmergencySettings = {
  emergencyFeatureEnabled: true,
  allowLocationInSosDefault: false,
  defaultEmergencyMessage:
    'Hello, I may need assistance. Please contact me as soon as possible. This is an emergency alert from HERORA AI.',
};

export interface UpcomingPeriodReminder {
  id: string;
  date: string;
  time: string;
  titleEn: string;
  titleBn: string;
  messageEn: string;
  messageBn: string;
  daysBefore: number;
}

interface CycleSummary {
  configured: boolean;
  estimatedNextDate: string | null;
  daysRemaining: number | null;
  fertileStart: string | null;
  fertileEnd: string | null;
  phaseLabelEn: string;
  phaseLabelBn: string;
  upcomingReminders: UpcomingPeriodReminder[];
}

function addDaysIso(baseIso: string, delta: number): string {
  const d = new Date(`${baseIso}T00:00:00`);
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

function computeCycleSummary(settings: CycleSettings): CycleSummary {
  if (!settings.lastPeriodStart) {
    return {
      configured: false,
      estimatedNextDate: null,
      daysRemaining: null,
      fertileStart: null,
      fertileEnd: null,
      phaseLabelEn: 'Not yet configured',
      phaseLabelBn: 'এখনো তথ্য যোগ করা হয়নি',
      upcomingReminders: [],
    };
  }

  const start = new Date(`${settings.lastPeriodStart}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return {
      configured: false,
      estimatedNextDate: null,
      daysRemaining: null,
      fertileStart: null,
      fertileEnd: null,
      phaseLabelEn: 'Invalid date',
      phaseLabelBn: 'সঠিক তারিখ দিন',
      upcomingReminders: [],
    };
  }

  const next = new Date(start);
  next.setDate(next.getDate() + settings.cycleLength);
  const nextIso = next.toISOString().slice(0, 10);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const cycleDay = Math.round((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const fertileStartDate = new Date(next);
  fertileStartDate.setDate(fertileStartDate.getDate() - 16);
  const fertileEndDate = new Date(next);
  fertileEndDate.setDate(fertileEndDate.getDate() - 12);

  let phaseLabelEn = 'Luteal Phase (Estimate)';
  let phaseLabelBn = 'লুটিয়াল ধাপ (আনুমানিক)';
  if (cycleDay >= 1 && cycleDay <= settings.periodDuration) {
    phaseLabelEn = `Menstrual Phase · Day ${cycleDay}`;
    phaseLabelBn = `পিরিয়ড ধাপ · দিন ${cycleDay}`;
  } else if (cycleDay > settings.periodDuration && cycleDay < settings.cycleLength - 14) {
    phaseLabelEn = `Follicular Phase · Day ${cycleDay}`;
    phaseLabelBn = `ফলিকুলার ধাপ · দিন ${cycleDay}`;
  } else if (cycleDay >= settings.cycleLength - 16 && cycleDay <= settings.cycleLength - 12) {
    phaseLabelEn = `Estimated Ovulation Window · Day ${cycleDay}`;
    phaseLabelBn = `আনুমানিক ওভুলেশন সময় · দিন ${cycleDay}`;
  } else if (diffDays < 0) {
    phaseLabelEn = `${Math.abs(diffDays)} day(s) past estimate`;
    phaseLabelBn = `আনুমানিক তারিখের ${Math.abs(diffDays)} দিন পর`;
  }

  const upcomingReminders: UpcomingPeriodReminder[] = [];
  const daysBefore = Math.max(1, Math.min(7, settings.reminderDaysBefore || 2));
  const timeStr = settings.preferredReminderTime || '09:00';

  if (daysBefore > 1) {
    upcomingReminders.push({
      id: `rem-${daysBefore}d`,
      date: addDaysIso(nextIso, -daysBefore),
      time: timeStr,
      daysBefore,
      titleEn: `${daysBefore} days before expected period (Estimate)`,
      titleBn: `আনুমানিক তারিখের ${daysBefore} দিন আগে`,
      messageEn:
        settings.customReminderNote.trim() ||
        'Your next period may start soon. Keep your hygiene essentials ready.',
      messageBn:
        settings.customReminderNote.trim() ||
        'আপনার পরবর্তী পিরিয়ড শীঘ্রই শুরু হতে পারে। প্রয়োজনীয় হাইজিন পণ্য প্রস্তুত রাখুন।',
    });
  }

  upcomingReminders.push({
    id: 'rem-1d',
    date: addDaysIso(nextIso, -1),
    time: timeStr,
    daysBefore: 1,
    titleEn: '1 day before expected period (Estimate)',
    titleBn: 'আনুমানিক তারিখের ১ দিন আগে',
    messageEn: 'Your expected period date is approaching. Remember to prepare your essentials.',
    messageBn: 'আপনার সম্ভাব্য পিরিয়ডের তারিখ কাছাকাছি। প্রয়োজনীয় সামগ্রী সাথে রাখুন।',
  });

  if (settings.onExpectedDateReminder) {
    upcomingReminders.push({
      id: 'rem-0d',
      date: nextIso,
      time: timeStr,
      daysBefore: 0,
      titleEn: 'Expected period start date (Estimate)',
      titleBn: 'সম্ভাব্য পিরিয়ড শুরুর তারিখ (আনুমানিক)',
      messageEn: 'Your expected period start date is today (estimate). Stay hydrated and comfortable.',
      messageBn: 'আজ আপনার সম্ভাব্য পিরিয়ড শুরুর তারিখ (আনুমানিক)। পর্যাপ্ত পানি পান করুন ও বিশ্রাম নিন।',
    });
  }

  return {
    configured: true,
    estimatedNextDate: nextIso,
    daysRemaining: diffDays,
    fertileStart: fertileStartDate.toISOString().slice(0, 10),
    fertileEnd: fertileEndDate.toISOString().slice(0, 10),
    phaseLabelEn,
    phaseLabelBn,
    upcomingReminders,
  };
}

function normalizeContact(raw: Partial<TrustedContact>): TrustedContact {
  return {
    id: raw.id || `CON-${Date.now()}`,
    name: raw.name || '',
    relation: raw.relation || 'Trusted Contact',
    countryCode: raw.countryCode || '+880',
    phone: raw.phone || '',
    note: raw.note || '',
    isEmergencyActive: raw.isEmergencyActive ?? true,
    allowCallShortcut: raw.allowCallShortcut ?? true,
    allowSmsShortcut: raw.allowSmsShortcut ?? true,
    receivePeriodReminder: raw.receivePeriodReminder ?? false,
    reminderTiming: raw.reminderTiming || '1-day-before',
    reminderTopic: raw.reminderTopic || 'expected-soon',
    customMessage: raw.customMessage || '',
  };
}

interface HeroraContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  activePage: PageId;
  navigate: (page: PageId, options?: { productId?: string; companionMode?: 'text' | 'voice' }) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  companionInitialMode: 'text' | 'voice';
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cart: CartItem[];
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  products: HygieneProduct[]; // Approved & publicly visible marketplace products
  allCatalogProducts: HygieneProduct[]; // Includes pending/rejected for Seller & Admin dashboards
  categories: CategoryMeta[];
  brands: string[];
  addCustomProduct: (product: HygieneProduct) => Promise<{ ok: boolean; error?: string }>;
  sellerUpdateProduct: (
    productId: string,
    patch: Partial<HygieneProduct>
  ) => Promise<{ ok: boolean; error?: string }>;
  updateProductImage: (productId: string, imageUrl: string) => Promise<void>;
  updateProductInventory: (
    productId: string,
    stockStatus: HygieneProduct['stockStatus'],
    stockCount?: number
  ) => Promise<void>;
  addProductReview: (productId: string, review: ProductReview) => Promise<void>;
  sellers: SellerProfile[];
  registerSeller: (seller: SellerProfile) => Promise<void>;
  orders: DemoOrder[];
  placeDemoOrder: (order: DemoOrder) => Promise<{ ok: boolean; error?: string }>;
  updateOrderStatus: (orderId: string, status: DemoOrder['status']) => Promise<void>;
  inquiries: SellerInquiry[];
  submitInquiry: (inquiry: SellerInquiry) => Promise<void>;
  washroomReviews: WashroomReview[];
  submitWashroomReview: (review: WashroomReview) => Promise<void>;
  // Admin Auth & Management
  isAdmin: boolean;
  adminLogin: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  adminLogout: () => void;
  adminCreateProduct: (product: HygieneProduct) => Promise<{ ok: boolean; error?: string }>;
  adminUpdateProduct: (productId: string, patch: Partial<HygieneProduct>) => Promise<{ ok: boolean; error?: string }>;
  adminDeleteProduct: (productId: string) => Promise<{ ok: boolean; error?: string }>;
  adminVerifySeller: (
    sellerId: string,
    verificationStatus: 'pending' | 'verified' | 'rejected'
  ) => Promise<{ ok: boolean; error?: string }>;
  adminAddCategory: (cat: CategoryMeta) => Promise<{ ok: boolean; error?: string }>;
  adminAddBrand: (brand: string) => Promise<{ ok: boolean; error?: string }>;
  // Cycle & Reminders
  cycleSettings: CycleSettings;
  updateCycleSettings: (next: Partial<CycleSettings>) => void;
  clearCycleSettings: () => void;
  addCycleLog: (entry: CycleLogEntry) => void;
  updateCycleLog: (entry: CycleLogEntry) => void;
  deleteCycleLog: (id: string) => void;
  cycleSummary: CycleSummary;
  // Emergency & Trusted Contacts
  trustedContacts: TrustedContact[];
  upsertContact: (contact: TrustedContact) => void;
  removeContact: (id: string) => void;
  emergencySettings: EmergencySettings;
  updateEmergencySettings: (next: Partial<EmergencySettings>) => void;
  savedArticleIds: string[];
  toggleSavedArticle: (id: string) => void;
  wipeAllLocalPrivateData: () => void;
  userLocation: ReturnType<typeof useUserLocation>;
  mapsApiKey: string;
  mapsQuotaExceeded: boolean;
  triggerMapsQuotaExceeded: () => void;
}

const HeroraContext = createContext<HeroraContextValue | null>(null);

export const HeroraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [activePage, setActivePage] = useState<PageId>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [companionInitialMode, setCompanionInitialMode] = useState<'text' | 'voice'>('text');
  const [cartOpen, setCartOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.cart);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>([]);

  const [customProducts, setCustomProducts] = useState<HygieneProduct[]>([]);
  const [productOverrides, setProductOverrides] = useState<Record<string, Partial<HygieneProduct>>>({});
  const [deletedProductIds, setDeletedProductIds] = useState<string[]>([]);
  const [productImages, setProductImages] = useState<Record<string, string>>({});
  const [customCategories, setCustomCategories] = useState<CategoryMeta[]>([]);
  const [customBrands, setCustomBrands] = useState<string[]>([]);
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [inquiries, setInquiries] = useState<SellerInquiry[]>([]);
  const [washroomReviews, setWashroomReviews] = useState<WashroomReview[]>([]);

  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.adminToken);
    } catch {
      return null;
    }
  });
  const [isAdmin, setIsAdmin] = useState(false);

  const [cycleSettings, setCycleSettings] = useState<CycleSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.cycle);
      return raw ? { ...DEFAULT_CYCLE, ...(JSON.parse(raw) as Partial<CycleSettings>) } : DEFAULT_CYCLE;
    } catch {
      return DEFAULT_CYCLE;
    }
  });

  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.contacts);
      const parsed = raw ? (JSON.parse(raw) as Array<Partial<TrustedContact>>) : [];
      return parsed.map(normalizeContact);
    } catch {
      return [];
    }
  });

  const [emergencySettings, setEmergencySettings] = useState<EmergencySettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.emergency);
      return raw ? { ...DEFAULT_EMERGENCY, ...(JSON.parse(raw) as Partial<EmergencySettings>) } : DEFAULT_EMERGENCY;
    } catch {
      return DEFAULT_EMERGENCY;
    }
  });

  const [savedArticleIds, setSavedArticleIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.savedArticles);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [mapsApiKey, setMapsApiKey] = useState<string>(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const userLocation = useUserLocation();

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    fetch('/api/maps/config')
      .then((r) => r.json())
      .then((data: { apiKey?: string }) => {
        if (data?.apiKey && !mapsApiKey) {
          setMapsApiKey(data.apiKey);
        }
      })
      .catch(() => undefined);

    fetch('/api/store')
      .then((r) => r.json())
      .then(
        (data: {
          customProducts?: HygieneProduct[];
          productOverrides?: Record<string, Partial<HygieneProduct>>;
          deletedProductIds?: string[];
          productImages?: Record<string, string>;
          customCategories?: CategoryMeta[];
          customBrands?: string[];
          sellers?: SellerProfile[];
          orders?: DemoOrder[];
          inquiries?: SellerInquiry[];
          washroomReviews?: WashroomReview[];
        }) => {
          if (data.customProducts) setCustomProducts(data.customProducts);
          if (data.productOverrides) setProductOverrides(data.productOverrides);
          if (data.deletedProductIds) setDeletedProductIds(data.deletedProductIds);
          if (data.productImages) setProductImages(data.productImages);
          if (data.customCategories) setCustomCategories(data.customCategories);
          if (data.customBrands) setCustomBrands(data.customBrands);
          if (data.sellers) setSellers(data.sellers);
          if (data.orders) setOrders(data.orders);
          if (data.inquiries) setInquiries(data.inquiries);
          if (data.washroomReviews) setWashroomReviews(data.washroomReviews);
        }
      )
      .catch(() => undefined);
  }, []);

  // Verify persisted admin session token on load
  useEffect(() => {
    if (!adminToken) {
      setIsAdmin(false);
      return;
    }
    fetch('/api/admin/session', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean }) => {
        if (data?.authenticated) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
          setAdminToken(null);
          localStorage.removeItem(STORAGE_KEYS.adminToken);
        }
      })
      .catch(() => setIsAdmin(false));
  }, [adminToken]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // Ignore
    }
  }, []);

  const navigate = useCallback(
    (page: PageId, options?: { productId?: string; companionMode?: 'text' | 'voice' }) => {
      if (options?.productId !== undefined) {
        setSelectedProductId(options.productId);
      } else if (page !== 'hercare') {
        // Keep selectedProductId clean unless explicitly navigating to a product
      }
      if (options?.companionMode) {
        setCompanionInitialMode(options.companionMode);
      }
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cycle, JSON.stringify(cycleSettings));
    } catch {
      // Ignore
    }
  }, [cycleSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(trustedContacts));
    } catch {
      // Ignore
    }
  }, [trustedContacts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.emergency, JSON.stringify(emergencySettings));
    } catch {
      // Ignore
    }
  }, [emergencySettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedArticles, JSON.stringify(savedArticleIds));
    } catch {
      // Ignore
    }
  }, [savedArticleIds]);

  const allCatalogProducts = useMemo<HygieneProduct[]>(() => {
    const deletedSet = new Set(deletedProductIds);
    const merged = [...customProducts, ...INITIAL_BD_PRODUCTS].filter((p) => !deletedSet.has(p.id));
    return merged.map((p) => {
      const ov = productOverrides[p.id] ?? {};
      const sellerMatch = sellers.find(
        (s) => (p.sellerId && s.id === p.sellerId) || (p.sellerName && s.businessName === p.sellerName)
      );
      const imageUrl = ov.imageUrl !== undefined ? ov.imageUrl : productImages[p.id] || p.imageUrl;
      return {
        ...p,
        ...ov,
        imageUrl: imageUrl || undefined,
        verifiedSeller: sellerMatch ? sellerMatch.verifiedPartner : Boolean(ov.verifiedSeller ?? p.verifiedSeller),
        approvalStatus: ov.approvalStatus ?? p.approvalStatus ?? 'approved',
      };
    });
  }, [customProducts, deletedProductIds, productOverrides, productImages, sellers]);

  const products = useMemo<HygieneProduct[]>(() => {
    return allCatalogProducts.filter((p) => (p.approvalStatus ?? 'approved') === 'approved');
  }, [allCatalogProducts]);

  const categories = useMemo<CategoryMeta[]>(() => {
    return [...MARKETPLACE_CATEGORIES, ...customCategories];
  }, [customCategories]);

  const brands = useMemo<string[]>(() => {
    const set = new Set<string>([...products.map((p) => p.brand), ...customBrands]);
    return Array.from(set).filter(Boolean).sort();
  }, [products, customBrands]);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { productId, quantity }];
    });
  }, []);

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleCompare = useCallback((productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  }, []);

  const addCustomProduct = useCallback(async (product: HygieneProduct) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      const data = (await res.json()) as { product?: HygieneProduct; error?: string };
      if (!res.ok || !data.product) {
        return { ok: false, error: data.error || 'Unable to submit product.' };
      }
      setCustomProducts((prev) => [data.product!, ...prev]);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error submitting product.' };
    }
  }, []);

  const sellerUpdateProduct = useCallback(
    async (productId: string, patch: Partial<HygieneProduct>) => {
      try {
        const res = await fetch(`/api/seller/products/${encodeURIComponent(productId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = (await res.json()) as { product?: HygieneProduct; error?: string };
        if (!res.ok || !data.product) {
          return { ok: false, error: data.error || 'Unable to update seller product.' };
        }
        setCustomProducts((prev) =>
          prev.map((p) => (p.id === productId ? data.product! : p))
        );
        setProductOverrides((prev) => ({
          ...prev,
          [productId]: { ...(prev[productId] ?? {}), ...data.product! },
        }));
        if (typeof data.product.imageUrl === 'string' && data.product.imageUrl) {
          setProductImages((prev) => ({ ...prev, [productId]: data.product!.imageUrl! }));
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error updating seller product.' };
      }
    },
    []
  );

  const updateProductImage = useCallback(async (productId: string, imageUrl: string) => {
    setProductImages((prev) => ({ ...prev, [productId]: imageUrl }));
    setProductOverrides((prev) => ({
      ...prev,
      [productId]: { ...(prev[productId] ?? {}), imageUrl },
    }));
    await fetch(`/api/products/${encodeURIComponent(productId)}/image`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl }),
    }).catch(() => undefined);
  }, []);

  const updateProductInventory = useCallback(
    async (productId: string, stockStatus: HygieneProduct['stockStatus'], stockCount?: number) => {
      setProductOverrides((prev) => ({
        ...prev,
        [productId]: { ...(prev[productId] ?? {}), stockStatus, stockCount },
      }));
      await fetch(`/api/products/${encodeURIComponent(productId)}/inventory`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stockStatus, stockCount }),
      }).catch(() => undefined);
    },
    []
  );

  const addProductReview = useCallback(async (productId: string, review: ProductReview) => {
    const existing = allCatalogProducts.find((p) => p.id === productId);
    const nextReviews = [review, ...(existing?.reviews ?? [])];
    setProductOverrides((prev) => ({
      ...prev,
      [productId]: { ...(prev[productId] ?? {}), reviews: nextReviews },
    }));
  }, [allCatalogProducts]);

  const registerSeller = useCallback(async (seller: SellerProfile) => {
    const res = await fetch('/api/sellers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(seller),
    }).catch(() => null);
    if (res && res.ok) {
      const data = (await res.json()) as { seller?: SellerProfile };
      if (data.seller) {
        setSellers((prev) => [data.seller!, ...prev]);
        return;
      }
    }
    setSellers((prev) => [{ ...seller, verifiedPartner: false, verificationStatus: 'pending' }, ...prev]);
  }, []);

  const placeDemoOrder = useCallback(async (order: DemoOrder) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      const data = (await res.json()) as { order?: DemoOrder; error?: string };
      if (!res.ok) {
        return { ok: false, error: data.error || 'Could not record order on backend.' };
      }
      setOrders((prev) => [data.order || order, ...prev]);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error communicating with order backend.' };
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, status: DemoOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => undefined);
  }, []);

  const submitInquiry = useCallback(async (inquiry: SellerInquiry) => {
    setInquiries((prev) => [inquiry, ...prev]);
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inquiry),
    }).catch(() => undefined);
  }, []);

  const submitWashroomReview = useCallback(async (review: WashroomReview) => {
    setWashroomReviews((prev) => [review, ...prev]);
    await fetch('/api/washrooms/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    }).catch(() => undefined);
  }, []);

  // Admin Auth & CRUD Methods
  const adminLogin = useCallback(async (passcode: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { authenticated?: boolean; token?: string; error?: string };
      if (!res.ok || !data.authenticated || !data.token) {
        return { ok: false, error: data.error || 'Invalid passcode.' };
      }
      setAdminToken(data.token);
      setIsAdmin(true);
      try {
        localStorage.setItem(STORAGE_KEYS.adminToken, data.token);
      } catch {
        // Ignore
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error signing in as admin.' };
    }
  }, []);

  const adminLogout = useCallback(() => {
    setAdminToken(null);
    setIsAdmin(false);
    try {
      localStorage.removeItem(STORAGE_KEYS.adminToken);
    } catch {
      // Ignore
    }
  }, []);

  const adminCreateProduct = useCallback(
    async (product: HygieneProduct) => {
      if (!adminToken) return { ok: false, error: 'Admin authentication required.' };
      try {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(product),
        });
        const data = (await res.json()) as { product?: HygieneProduct; error?: string };
        if (!res.ok || !data.product) return { ok: false, error: data.error || 'Failed to add product.' };
        setCustomProducts((prev) => [data.product!, ...prev]);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error creating product.' };
      }
    },
    [adminToken]
  );

  const adminUpdateProduct = useCallback(
    async (productId: string, patch: Partial<HygieneProduct>) => {
      if (!adminToken) return { ok: false, error: 'Admin authentication required.' };
      try {
        const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(patch),
        });
        const data = (await res.json()) as { ok?: boolean; patch?: Partial<HygieneProduct>; error?: string };
        if (!res.ok) return { ok: false, error: data.error || 'Failed to update product.' };
        const applied = data.patch || patch;
        setProductOverrides((prev) => ({
          ...prev,
          [productId]: { ...(prev[productId] ?? {}), ...applied },
        }));
        if (typeof patch.imageUrl === 'string') {
          setProductImages((prev) => {
            const next = { ...prev };
            if (patch.imageUrl?.trim()) next[productId] = patch.imageUrl.trim();
            else delete next[productId];
            return next;
          });
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error updating product.' };
      }
    },
    [adminToken]
  );

  const adminDeleteProduct = useCallback(
    async (productId: string) => {
      if (!adminToken) return { ok: false, error: 'Admin authentication required.' };
      try {
        const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) return { ok: false, error: data.error || 'Failed to delete product.' };
        setCustomProducts((prev) => prev.filter((p) => p.id !== productId));
        setDeletedProductIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error deleting product.' };
      }
    },
    [adminToken]
  );

  const adminVerifySeller = useCallback(
    async (sellerId: string, verificationStatus: 'pending' | 'verified' | 'rejected') => {
      if (!adminToken) return { ok: false, error: 'Admin authentication required.' };
      try {
        const res = await fetch(`/api/admin/sellers/${encodeURIComponent(sellerId)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ verificationStatus }),
        });
        const data = (await res.json()) as { verifiedPartner?: boolean; error?: string };
        if (!res.ok) return { ok: false, error: data.error || 'Failed to update seller status.' };
        const verifiedPartner = verificationStatus === 'verified';
        setSellers((prev) =>
          prev.map((s) => (s.id === sellerId ? { ...s, verificationStatus, verifiedPartner } : s))
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error verifying seller.' };
      }
    },
    [adminToken]
  );

  const adminAddCategory = useCallback(
    async (cat: CategoryMeta) => {
      if (!adminToken) return { ok: false, error: 'Admin authentication required.' };
      try {
        const res = await fetch('/api/admin/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(cat),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) return { ok: false, error: data.error || 'Failed to add category.' };
        setCustomCategories((prev) =>
          prev.some((c) => c.id === cat.id) ? prev : [...prev, { ...cat, custom: true }]
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error adding category.' };
      }
    },
    [adminToken]
  );

  const adminAddBrand = useCallback(
    async (brand: string) => {
      if (!adminToken) return { ok: false, error: 'Admin authentication required.' };
      try {
        const res = await fetch('/api/admin/brands', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ brand }),
        });
        const data = (await res.json()) as { brand?: string; error?: string };
        if (!res.ok || !data.brand) return { ok: false, error: data.error || 'Failed to add brand.' };
        setCustomBrands((prev) => (prev.includes(data.brand!) ? prev : [...prev, data.brand!]));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error adding brand.' };
      }
    },
    [adminToken]
  );

  const updateCycleSettings = useCallback((next: Partial<CycleSettings>) => {
    setCycleSettings((prev) => ({ ...prev, ...next }));
  }, []);

  const clearCycleSettings = useCallback(() => {
    setCycleSettings(DEFAULT_CYCLE);
  }, []);

  const addCycleLog = useCallback((entry: CycleLogEntry) => {
    setCycleSettings((prev) => ({
      ...prev,
      lastPeriodStart:
        !prev.lastPeriodStart || entry.startDate > prev.lastPeriodStart
          ? entry.startDate
          : prev.lastPeriodStart,
      history: [entry, ...prev.history.filter((h) => h.id !== entry.id)].sort((a, b) =>
        b.startDate.localeCompare(a.startDate)
      ),
    }));
  }, []);

  const updateCycleLog = useCallback((entry: CycleLogEntry) => {
    setCycleSettings((prev) => {
      const nextHistory = prev.history
        .map((h) => (h.id === entry.id ? entry : h))
        .sort((a, b) => b.startDate.localeCompare(a.startDate));
      return {
        ...prev,
        lastPeriodStart: nextHistory[0]?.startDate || prev.lastPeriodStart,
        history: nextHistory,
      };
    });
  }, []);

  const deleteCycleLog = useCallback((id: string) => {
    setCycleSettings((prev) => {
      const nextHistory = prev.history.filter((h) => h.id !== id);
      return {
        ...prev,
        history: nextHistory,
      };
    });
  }, []);

  const cycleSummary = useMemo(() => computeCycleSummary(cycleSettings), [cycleSettings]);

  // Client-side local browser reminder scheduler when enabled & permission granted
  useEffect(() => {
    if (!cycleSettings.localRemindersEnabled || !cycleSummary.configured) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    const checkAndFire = () => {
      const now = new Date();
      const todayIso = now.toISOString().slice(0, 10);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      for (const rem of cycleSummary.upcomingReminders) {
        if (rem.date !== todayIso) continue;
        const [hh, mm] = rem.time.split(':').map(Number);
        const targetMinutes = (hh || 9) * 60 + (mm || 0);
        if (nowMinutes < targetMinutes) continue;

        const key = `${rem.id}:${rem.date}`;
        try {
          if (localStorage.getItem(STORAGE_KEYS.lastNotified) === key) continue;
          new Notification(language === 'bn' ? rem.titleBn : rem.titleEn, {
            body: language === 'bn' ? rem.messageBn : rem.messageEn,
          });
          localStorage.setItem(STORAGE_KEYS.lastNotified, key);
        } catch {
          // Ignore notification failure
        }
      }
    };

    checkAndFire();
    const intervalId = window.setInterval(checkAndFire, 60000);
    return () => window.clearInterval(intervalId);
  }, [cycleSettings.localRemindersEnabled, cycleSummary, language]);

  const upsertContact = useCallback((contact: TrustedContact) => {
    const normalized = normalizeContact(contact);
    setTrustedContacts((prev) => {
      const exists = prev.some((c) => c.id === normalized.id);
      if (exists) return prev.map((c) => (c.id === normalized.id ? normalized : c));
      if (prev.length >= 10) return prev;
      return [...prev, normalized];
    });
  }, []);

  const removeContact = useCallback((id: string) => {
    setTrustedContacts((prev) => prev.filter((c) => c.id !== id));
    setCycleSettings((prev) =>
      prev.selectedShareContactId === id ? { ...prev, selectedShareContactId: null } : prev
    );
  }, []);

  const updateEmergencySettings = useCallback((next: Partial<EmergencySettings>) => {
    setEmergencySettings((prev) => ({ ...prev, ...next }));
  }, []);

  const toggleSavedArticle = useCallback((id: string) => {
    setSavedArticleIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }, []);

  const wipeAllLocalPrivateData = useCallback(() => {
    setCycleSettings(DEFAULT_CYCLE);
    setTrustedContacts([]);
    setEmergencySettings(DEFAULT_EMERGENCY);
    setCart([]);
    setSavedArticleIds([]);
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        if (key !== STORAGE_KEYS.lang && key !== STORAGE_KEYS.adminToken) {
          localStorage.removeItem(key);
        }
      });
    } catch {
      // Ignore
    }
  }, []);

  const triggerMapsQuotaExceeded = useCallback(() => {
    setMapsQuotaExceeded(true);
  }, []);

  const value: HeroraContextValue = {
    language,
    setLanguage,
    activePage,
    navigate,
    selectedProductId,
    setSelectedProductId,
    companionInitialMode,
    cartOpen,
    setCartOpen,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    compareIds,
    toggleCompare,
    products,
    allCatalogProducts,
    categories,
    brands,
    addCustomProduct,
    sellerUpdateProduct,
    updateProductImage,
    updateProductInventory,
    addProductReview,
    sellers,
    registerSeller,
    orders,
    placeDemoOrder,
    updateOrderStatus,
    inquiries,
    submitInquiry,
    washroomReviews,
    submitWashroomReview,
    isAdmin,
    adminLogin,
    adminLogout,
    adminCreateProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminVerifySeller,
    adminAddCategory,
    adminAddBrand,
    cycleSettings,
    updateCycleSettings,
    clearCycleSettings,
    addCycleLog,
    updateCycleLog,
    deleteCycleLog,
    cycleSummary,
    trustedContacts,
    upsertContact,
    removeContact,
    emergencySettings,
    updateEmergencySettings,
    savedArticleIds,
    toggleSavedArticle,
    wipeAllLocalPrivateData,
    userLocation,
    mapsApiKey,
    mapsQuotaExceeded,
    triggerMapsQuotaExceeded,
  };

  return <HeroraContext.Provider value={value}>{children}</HeroraContext.Provider>;
};

export function useHerora() {
  const ctx = useContext(HeroraContext);
  if (!ctx) throw new Error('useHerora must be used inside HeroraProvider');
  return ctx;
}
