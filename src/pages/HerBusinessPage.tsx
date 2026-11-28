import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit2,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  Lightbulb,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { ProductImage } from '../components/ProductImage';
import { useHerora } from '../context/HeroraContext';
import type { CategoryMeta, HygieneProduct, ProductCategory, SellerProfile } from '../types';

type SellerTab =
  | 'overview'
  | 'business'
  | 'products'
  | 'orders'
  | 'messages'
  | 'insights'
  | 'grow'
  | 'settings';

const BUSINESS_CATEGORIES = [
  'Menstrual hygiene products',
  'Reusable hygiene products',
  'Personal care',
  'Eco-friendly products',
  "Women's wellness products",
  'Handmade products',
  'Other relevant businesses',
] as const;

const BD_DISTRICTS = [
  'Dhaka',
  'Chattogram',
  'Rajshahi',
  'Sylhet',
  'Khulna',
  'Rangpur',
  'Barishal',
  'Mymensingh',
  'Cumilla',
  'Gazipur',
  'Narayanganj',
  'Bogura',
  'Other District in Bangladesh',
];

const FLOW_STAGES = [
  {
    id: 'entrepreneur',
    title: 'Entrepreneur',
    titleBn: 'উদ্যোক্তা',
    desc: 'A woman-led venture or artisan studio prepares safe hygiene or wellness goods.',
    descBn: 'একজন নারী উদ্যোক্তা বা স্টুডিও নিরাপদ হাইজিন ও স্বাস্থ্যসেবা পণ্য তৈরি করেন।',
  },
  {
    id: 'herbusiness',
    title: 'HerBusiness',
    titleBn: 'হারবিজনেস',
    desc: 'Register your business profile step-by-step and upload product details & photos.',
    descBn: 'ধাপে ধাপে ব্যবসা নিবন্ধন করুন এবং পণ্যের তথ্য ও ছবি যুক্ত করুন।',
  },
  {
    id: 'approval',
    title: 'Product Approval',
    titleBn: 'পণ্য অনুমোদন',
    desc: 'Drafts are reviewed for authenticity, pricing clarity, and honest labeling before going live.',
    descBn: 'সঠিক লেবেল, মূল্য ও সত্যতা যাচাইয়ের পর পণ্য অনুমোদন করা হয়।',
  },
  {
    id: 'hercare',
    title: 'HerCare Marketplace',
    titleBn: 'হারকেয়ার মার্কেটপ্লেস',
    desc: 'Approved products appear automatically on HerCare Marketplace shelves.',
    descBn: 'অনুমোদিত পণ্য স্বয়ংক্রিয়ভাবে হারকেয়ার মার্কেটপ্লেসে প্রদর্শিত হয়।',
  },
  {
    id: 'customer',
    title: 'Customer',
    titleBn: 'ক্রেতা সংযোগ',
    desc: 'Customers discover your products, message your storefront, and place orders directly.',
    descBn: 'ক্রেতারা আপনার পণ্য খুঁজে পান, বার্তা পাঠান এবং সহজে অর্ডার করেন।',
  },
] as const;

const GROWTH_JOURNEY_STAGES = [
  {
    id: 'idea',
    step: '01',
    title: 'Idea',
    summary: 'Identify a real local hygiene, comfort, or sustainable care need in your community.',
    actionLabel: 'Read HerLearn Market Literacy',
  },
  {
    id: 'registration',
    step: '02',
    title: 'Registration',
    summary: 'Complete the 3-step business profile with your category, district, and story.',
    actionLabel: 'Open My Business',
  },
  {
    id: 'listing',
    step: '03',
    title: 'Product Listing',
    summary: 'Add clear packaging photos, honest materials, pack counts, and transparent BDT pricing.',
    actionLabel: 'Add a Product',
  },
  {
    id: 'approval',
    step: '04',
    title: 'Approval',
    summary: 'Marketplace review verifies listings so shoppers trust every brand on HERORA.',
    actionLabel: 'Track Approval Status',
  },
  {
    id: 'launch',
    step: '05',
    title: 'Marketplace Launch',
    summary: 'Approved listings publish straight to HerCare Marketplace & "Products from HERORA Sellers".',
    actionLabel: 'Preview HerCare Storefront',
  },
  {
    id: 'growth',
    step: '06',
    title: 'Customer Growth',
    summary: 'Respond to buyer inquiries, manage stock accurately, and refine packs from real feedback.',
    actionLabel: 'Check Inquiries & Orders',
  },
] as const;

export const HerBusinessPage: React.FC = () => {
  const {
    language,
    products,
    allCatalogProducts,
    categories,
    brands,
    addCustomProduct,
    sellerUpdateProduct,
    updateProductImage,
    updateProductInventory,
    sellers,
    registerSeller,
    orders,
    updateOrderStatus,
    inquiries,
    navigate,
    isAdmin,
    adminLogin,
    adminLogout,
    adminCreateProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminVerifySeller,
    adminAddCategory,
    adminAddBrand,
  } = useHerora();

  const isBn = language === 'bn';
  const [workspaceTab, setWorkspaceTab] = useState<'seller' | 'admin'>('seller');
  const [sellerTab, setSellerTab] = useState<SellerTab>('overview');
  const [activeFlowIdx, setActiveFlowIdx] = useState(0);
  const [activeJourneyIdx, setActiveJourneyIdx] = useState(0);

  const launchpadRef = useRef<HTMLDivElement | null>(null);
  const dashboardRef = useRef<HTMLDivElement | null>(null);

  // Selected active seller profile (for settings/product attribution)
  const [activeSellerId, setActiveSellerId] = useState<string>('');
  const currentSeller = useMemo(
    () => sellers.find((s) => s.id === activeSellerId) || sellers[0] || null,
    [sellers, activeSellerId]
  );

  // Step-by-Step Seller Business Registration State (3 steps)
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [focusCategory, setFocusCategory] = useState<string>(BUSINESS_CATEGORIES[0]);
  const [district, setDistrict] = useState('Dhaka');
  const [sellerPhone, setSellerPhone] = useState('');
  const [websiteOrSocial, setWebsiteOrSocial] = useState('');
  const [story, setStory] = useState('');
  const [sellerLogoUrl, setSellerLogoUrl] = useState('');
  const [sellerNotice, setSellerNotice] = useState<string | null>(null);

  // Seller Product Add / Edit Studio State
  const [editingSellerProductId, setEditingSellerProductId] = useState<string | null>(null);
  const [prodBrand, setProdBrand] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('reusable-pads');
  const [prodPackSize, setProdPackSize] = useState('4 Pads');
  const [prodPrice, setProdPrice] = useState(450);
  const [prodStockCount, setProdStockCount] = useState(20);
  const [prodDesc, setProdDesc] = useState('');
  const [prodSpecsAbsorbent, setProdSpecsAbsorbent] = useState('');
  const [prodGallery, setProdGallery] = useState<string[]>([]);
  const [prodImageUrlInput, setProdImageUrlInput] = useState('');
  const [prodNotice, setProdNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [sellerStatusFilter, setSellerStatusFilter] = useState<
    'all' | 'draft' | 'pending' | 'approved' | 'rejected'
  >('all');

  // Seller inline stock editing
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({});

  // Admin Login State
  const [passcode, setPasscode] = useState('');
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);

  // Admin Sub-tabs & Feedback
  const [adminTab, setAdminTab] = useState<'products' | 'approvals' | 'taxonomy'>('products');
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);
  const [adminProductSearch, setAdminProductSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});

  // Admin Create Product Form
  const [newAdmName, setNewAdmName] = useState('');
  const [newAdmNameBn, setNewAdmNameBn] = useState('');
  const [newAdmBrand, setNewAdmBrand] = useState('Senora');
  const [newAdmCategory, setNewAdmCategory] = useState<ProductCategory>('sanitary-pads');
  const [newAdmPack, setNewAdmPack] = useState('10 Pads');
  const [newAdmPrice, setNewAdmPrice] = useState(140);
  const [newAdmStockCount, setNewAdmStockCount] = useState(30);
  const [newAdmStockStatus, setNewAdmStockStatus] =
    useState<HygieneProduct['stockStatus']>('in-stock');
  const [newAdmFlow, setNewAdmFlow] = useState<HygieneProduct['flowLevel']>('Regular');
  const [newAdmReusable, setNewAdmReusable] = useState(false);
  const [newAdmIsDemo, setNewAdmIsDemo] = useState(true);
  const [newAdmDesc, setNewAdmDesc] = useState('');
  const [newAdmImgUrl, setNewAdmImgUrl] = useState('');
  const [newAdmGalleryInput, setNewAdmGalleryInput] = useState('');

  // Admin Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<HygieneProduct | null>(null);
  const [editGalleryInput, setEditGalleryInput] = useState('');

  // Admin Taxonomy Forms
  const [newCatId, setNewCatId] = useState('');
  const [newCatLabelEn, setNewCatLabelEn] = useState('');
  const [newCatLabelBn, setNewCatLabelBn] = useState('');
  const [newCatDescEn, setNewCatDescEn] = useState('');
  const [newBrandName, setNewBrandName] = useState('');

  const readFileAsDataUrl = (file: File | undefined, cb: (url: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const jumpToSellerTab = (tab: SellerTab) => {
    setWorkspaceTab('seller');
    setSellerTab(tab);
    setTimeout(() => {
      dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim()) return;
    const profile: SellerProfile = {
      id: `SEL-${Date.now().toString().slice(-5)}`,
      businessName: businessName.trim(),
      ownerName: ownerName.trim(),
      district,
      phone: sellerPhone.trim(),
      focusCategory,
      story: story.trim(),
      logoUrl: sellerLogoUrl.trim() || undefined,
      websiteOrSocial: websiteOrSocial.trim() || undefined,
      verifiedPartner: false,
      verificationStatus: 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    await registerSeller(profile);
    setActiveSellerId(profile.id);
    setBusinessName('');
    setOwnerName('');
    setSellerPhone('');
    setWebsiteOrSocial('');
    setStory('');
    setSellerLogoUrl('');
    setRegStep(1);
    setSellerNotice(
      isBn
        ? 'আপনার ব্যবসার প্রোফাইল জমা হয়েছে! যাচাই অবস্থা "Pending Verification" হিসেবে সংরক্ষিত হয়েছে। এখন আপনি My Products থেকে পণ্য যুক্ত করতে পারেন।'
        : `Business profile "${profile.businessName}" submitted! Status starts as Pending Verification. You can now add products under My Products.`
    );
  };

  const resetSellerProductForm = () => {
    setEditingSellerProductId(null);
    setProdBrand('');
    setProdName('');
    setProdCategory('reusable-pads');
    setProdPackSize('4 Pads');
    setProdPrice(450);
    setProdStockCount(20);
    setProdDesc('');
    setProdSpecsAbsorbent('');
    setProdGallery([]);
    setProdImageUrlInput('');
  };

  const loadSellerProductForEdit = (p: HygieneProduct) => {
    setEditingSellerProductId(p.id);
    setProdBrand(p.brand);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPackSize(p.packSize);
    setProdPrice(p.priceBdt);
    setProdStockCount(p.stockCount ?? 0);
    setProdDesc(p.description);
    setProdSpecsAbsorbent(p.specs?.absorbentType || '');
    const imgs =
      p.galleryImages && p.galleryImages.length > 0
        ? p.galleryImages
        : p.imageUrl
        ? [p.imageUrl]
        : [];
    setProdGallery(imgs);
    setProdImageUrlInput('');
    setProdNotice(null);
  };

  const handleSellerProductAction = async (targetStatus: 'draft' | 'pending') => {
    if (!prodName.trim() || !prodBrand.trim()) {
      setProdNotice({
        ok: false,
        msg: isBn ? 'অনুগ্রহ করে পণ্যের নাম এবং ব্র্যান্ড লিখুন।' : 'Please enter both Product Title and Brand/Studio Name.',
      });
      return;
    }

    const combinedGallery = [...prodGallery];
    if (prodImageUrlInput.trim() && !combinedGallery.includes(prodImageUrlInput.trim())) {
      combinedGallery.push(prodImageUrlInput.trim());
    }
    const primaryImg = combinedGallery[0] || undefined;

    if (editingSellerProductId) {
      const res = await sellerUpdateProduct(editingSellerProductId, {
        brand: prodBrand.trim(),
        name: prodName.trim(),
        nameBn: prodName.trim(),
        category: prodCategory,
        packSize: prodPackSize.trim() || '1 Pack',
        priceBdt: Number(prodPrice) || 100,
        stockCount: Number(prodStockCount) || 0,
        stockStatus: prodStockCount > 0 ? 'in-stock' : 'out-of-stock',
        description: prodDesc.trim() || 'Listed via HerBusiness Seller Studio.',
        imageUrl: primaryImg || '',
        galleryImages: combinedGallery,
        approvalStatus: targetStatus,
        rejectionReason: targetStatus === 'pending' ? '' : undefined,
        specs: {
          absorbentType: prodSpecsAbsorbent.trim() || 'Seller-provided specification',
          wings: 'See seller details',
          skinNote: 'Submitted by women-led seller',
        },
      });
      if (res.ok) {
        resetSellerProductForm();
        setProdNotice({
          ok: true,
          msg:
            targetStatus === 'draft'
              ? isBn
                ? 'খসড়া (Draft) হিসেবে সংরক্ষিত হয়েছে।'
                : 'Product changes saved as Draft.'
              : isBn
              ? 'পণ্যটি পুনরায় অনুমোদনের জন্য জমা দেওয়া হয়েছে (Under Review)।'
              : 'Product updated and submitted for approval (Under Review).',
        });
      } else {
        setProdNotice({ ok: false, msg: res.error || 'Could not update product.' });
      }
      return;
    }

    const newProduct: HygieneProduct = {
      id: `seller-prod-${Date.now()}`,
      brand: prodBrand.trim(),
      manufacturer: currentSeller?.businessName || prodBrand.trim(),
      name: prodName.trim(),
      nameBn: prodName.trim(),
      category: prodCategory,
      packSize: prodPackSize.trim() || '1 Pack',
      variant: 'Women-Led Small Business Listing',
      priceBdt: Number(prodPrice) || 100,
      sellerId: currentSeller?.id,
      sellerName: currentSeller?.businessName || 'Registered Local Seller',
      sellerPhone: currentSeller?.phone || '+8801700000000',
      verifiedSeller: Boolean(currentSeller?.verifiedPartner),
      stockStatus: prodStockCount > 0 ? 'in-stock' : 'out-of-stock',
      stockCount: prodStockCount,
      lastUpdated: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      description: prodDesc.trim() || 'Listed via HerBusiness Seller Launchpad.',
      descriptionBn: prodDesc.trim() || 'হারবিজনেস সেলার স্টুডিওর মাধ্যমে তালিকাভুক্ত পণ্য।',
      flowLevel: 'All Flows',
      reusable:
        prodCategory === 'reusable-pads' ||
        prodCategory === 'menstrual-cups' ||
        prodCategory === 'period-underwear',
      imageUrl: primaryImg,
      galleryImages: combinedGallery,
      listingSource: 'seller-listed',
      approvalStatus: targetStatus,
      isDemo: false,
      specs: {
        absorbentType: prodSpecsAbsorbent.trim() || 'Seller-provided specification',
        wings: 'See seller details',
        skinNote: 'Submitted by women-led seller',
      },
    };

    const res = await addCustomProduct(newProduct);
    if (res.ok) {
      resetSellerProductForm();
      setProdNotice({
        ok: true,
        msg:
          targetStatus === 'draft'
            ? isBn
              ? 'পণ্যটি খসড়া (Draft) হিসেবে সংরক্ষিত হয়েছে। প্রস্তুত হলে অনুমোদনের জন্য জমা দিন।'
              : 'Saved as Draft. You can edit photos or submit it for approval anytime.'
            : isBn
            ? 'পণ্যটি জমা হয়েছে (অনুমোদনের অপেক্ষায়)। অনুমোদিত হলে HerCare মার্কেটপ্লেসে দেখাবে।'
            : 'Submitted for approval (Under Review). It will publish directly to HerCare Marketplace once approved.',
      });
    } else {
      setProdNotice({ ok: false, msg: res.error || 'Could not submit product.' });
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminBusy(true);
    setAdminLoginError(null);
    const res = await adminLogin(passcode);
    setAdminBusy(false);
    if (!res.ok) {
      setAdminLoginError(res.error || 'Authentication failed.');
    } else {
      setPasscode('');
    }
  };

  const handleAdminCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmName.trim() || !newAdmBrand.trim()) return;
    const gallery = newAdmGalleryInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const mainImg = newAdmImgUrl.trim() || undefined;
    if (mainImg && !gallery.includes(mainImg)) gallery.unshift(mainImg);

    const prod: HygieneProduct = {
      id: `adm-prod-${Date.now()}`,
      brand: newAdmBrand.trim(),
      manufacturer: newAdmBrand.trim(),
      name: newAdmName.trim(),
      nameBn: newAdmNameBn.trim() || newAdmName.trim(),
      category: newAdmCategory,
      packSize: newAdmPack.trim() || '1 Pack',
      variant: 'Marketplace Admin Listing',
      priceBdt: Number(newAdmPrice) || 100,
      sellerName: 'HERORA Official Marketplace',
      sellerPhone: '+8801700000000',
      verifiedSeller: true,
      stockStatus: newAdmStockStatus,
      stockCount: Number(newAdmStockCount) || 0,
      lastUpdated: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      description: newAdmDesc.trim() || 'Added by HERORA Marketplace Admin.',
      descriptionBn: newAdmDesc.trim() || 'মার্কেটপ্লেস অ্যাডমিন কর্তৃক যুক্ত পণ্য।',
      flowLevel: newAdmFlow,
      reusable: newAdmReusable,
      imageUrl: mainImg,
      galleryImages: gallery,
      listingSource: 'admin-listed',
      approvalStatus: 'approved',
      isDemo: newAdmIsDemo,
      specs: {
        absorbentType: 'Listed via Marketplace Admin',
        wings: 'See pack details',
        skinNote: 'Refer to packaging label',
      },
    };

    const res = await adminCreateProduct(prod);
    if (res.ok) {
      setNewAdmName('');
      setNewAdmNameBn('');
      setNewAdmDesc('');
      setNewAdmImgUrl('');
      setNewAdmGalleryInput('');
      setAdminFeedback(`Product "${prod.name}" created and live in HerCare Marketplace.`);
    } else {
      setAdminFeedback(res.error || 'Failed to create product.');
    }
  };

  const handleSaveEditedProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const res = await adminUpdateProduct(editingProduct.id, {
      name: editingProduct.name,
      nameBn: editingProduct.nameBn,
      brand: editingProduct.brand,
      category: editingProduct.category,
      packSize: editingProduct.packSize,
      priceBdt: Number(editingProduct.priceBdt),
      stockStatus: editingProduct.stockStatus,
      stockCount: editingProduct.stockCount,
      description: editingProduct.description,
      imageUrl: editingProduct.imageUrl || '',
      galleryImages: editingProduct.galleryImages || [],
      approvalStatus: editingProduct.approvalStatus || 'approved',
      rejectionReason: editingProduct.rejectionReason || '',
      isDemo: editingProduct.isDemo,
    });
    if (res.ok) {
      setAdminFeedback(`Updated "${editingProduct.name}".`);
      setEditingProduct(null);
    } else {
      setAdminFeedback(res.error || 'Failed to save changes.');
    }
  };

  const sellerSubmittedProducts = useMemo(
    () => allCatalogProducts.filter((p) => p.listingSource === 'seller-listed'),
    [allCatalogProducts]
  );

  const visibleSellerProducts = useMemo(() => {
    if (sellerStatusFilter === 'all') return sellerSubmittedProducts;
    return sellerSubmittedProducts.filter(
      (p) => (p.approvalStatus ?? 'approved') === sellerStatusFilter
    );
  }, [sellerSubmittedProducts, sellerStatusFilter]);

  const sellerCounts = useMemo(() => {
    let draft = 0;
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    sellerSubmittedProducts.forEach((p) => {
      const s = p.approvalStatus ?? 'approved';
      if (s === 'draft') draft += 1;
      else if (s === 'pending') pending += 1;
      else if (s === 'rejected') rejected += 1;
      else approved += 1;
    });
    return { total: sellerSubmittedProducts.length, draft, pending, approved, rejected };
  }, [sellerSubmittedProducts]);

  const pendingProducts = useMemo(
    () => allCatalogProducts.filter((p) => p.approvalStatus === 'pending'),
    [allCatalogProducts]
  );

  const filteredAdminProducts = useMemo(() => {
    const q = adminProductSearch.trim().toLowerCase();
    if (!q) return allCatalogProducts;
    return allCatalogProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q)
    );
  }, [allCatalogProducts, adminProductSearch]);

  // Strictly real derived metrics from actual orders (never fabricated)
  const totalOrderVolume = useMemo(
    () => orders.reduce((sum, o) => sum + o.totalBdt, 0),
    [orders]
  );
  const totalUnitsOrdered = useMemo(
    () => orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0),
    [orders]
  );

  const getStatusBadge = (status: HygieneProduct['approvalStatus']) => {
    if (status === 'draft') {
      return {
        label: isBn ? 'খসড়া (Draft)' : 'Draft',
        cls: 'bg-[#F5F2F8] text-[#4A4252] border-[#DCD4E6]',
      };
    }
    if (status === 'pending') {
      return {
        label: isBn ? 'পর্যালোচনাধীন (Under Review)' : 'Under Review',
        cls: 'bg-[#FDF4E7] text-[#7A5117] border-[#ECD5AF]',
      };
    }
    if (status === 'rejected') {
      return {
        label: isBn ? 'প্রত্যাখ্যাত (Rejected)' : 'Rejected',
        cls: 'bg-[#FDF2F4] text-[#9E3249] border-[#F3CCD5]',
      };
    }
    return {
      label: isBn ? 'প্রকাশিত (Published)' : 'Published',
      cls: 'bg-[#EFF5F1] text-[#2F5B48] border-[#C6DFD0]',
    };
  };

  const sellerNavItems: Array<{ id: SellerTab; labelEn: string; labelBn: string; icon: React.ReactNode; count?: number }> = [
    { id: 'overview', labelEn: 'Overview', labelBn: 'একনজরে', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
    { id: 'business', labelEn: 'My Business', labelBn: 'আমার ব্যবসা', icon: <Store className="h-3.5 w-3.5" /> },
    {
      id: 'products',
      labelEn: 'My Products',
      labelBn: 'আমার পণ্য',
      icon: <Package className="h-3.5 w-3.5" />,
      count: sellerCounts.total,
    },
    {
      id: 'orders',
      labelEn: 'Orders',
      labelBn: 'অর্ডার',
      icon: <ClipboardList className="h-3.5 w-3.5" />,
      count: orders.length,
    },
    {
      id: 'messages',
      labelEn: 'Customer Messages',
      labelBn: 'ক্রেতার বার্তা',
      icon: <MessageSquare className="h-3.5 w-3.5" />,
      count: inquiries.length,
    },
    { id: 'insights', labelEn: 'Sales Insights', labelBn: 'বিক্রয় তথ্য', icon: <BarChart3 className="h-3.5 w-3.5" /> },
    { id: 'grow', labelEn: 'Grow With HERORA', labelBn: 'ব্যবসা বৃদ্ধি', icon: <TrendingUp className="h-3.5 w-3.5" /> },
    { id: 'settings', labelEn: 'Settings', labelBn: 'সেটিংস', icon: <SettingsIcon className="h-3.5 w-3.5" /> },
  ];

  return (
    <ModuleAtmosphere variant="growth">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 pb-24">
        {/* Hero Launchpad Banner */}
        <section className="glass-card rounded-3xl p-6 sm:p-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2F5B48]">
              <Sparkles className="h-4 w-4 text-[#6D4C7D]" />
              <span>
                {isBn
                  ? 'নারী-নেতৃত্বাধীন ব্যবসা লঞ্চপ্যাড · বাংলাদেশ'
                  : 'Women-Led Business Launchpad · Bangladesh'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1A24] leading-[1.12] text-balance">
              {isBn
                ? 'আপনার উদ্যোগ সবার সামনে পৌঁছানোর যোগ্য।'
                : 'Your Business Deserves to Be Seen.'}
            </h1>

            <p className="text-sm sm:text-base text-[#4A4252] max-w-2xl leading-relaxed">
              {isBn
                ? 'আপনার ব্যবসা নিবন্ধন করুন, পণ্যগুলো সুন্দরভাবে সাজিয়ে উপস্থাপন করুন এবং হারকেয়ার মার্কেটপ্লেসের মাধ্যমে সরাসরি ক্রেতাদের সাথে যুক্ত হোন।'
                : 'Launch your business, showcase your products, and connect with customers through HERORA.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setRegStep(1);
                  jumpToSellerTab('business');
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#6D4C7D] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#5B3D6A] transition-colors"
              >
                <Briefcase className="h-4 w-4" />
                <span>{isBn ? 'আপনার ব্যবসা শুরু করুন' : 'Start Your Business'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  launchpadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center gap-2 rounded-2xl border border-[#D8D0E0] bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#3E274B] hover:border-[#6D4C7D] transition-colors"
              >
                <span>{isBn ? 'সেলার সুযোগগুলো দেখুন' : 'Explore Seller Opportunities'}</span>
              </button>
            </div>

            {/* Workspace Mode Switcher */}
            <div className="pt-2">
              <div className="inline-flex rounded-xl bg-[#F5F2F8]/90 p-1 border border-[#E2D8EB]">
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('seller')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    workspaceTab === 'seller'
                      ? 'bg-[#6D4C7D] text-white shadow-xs'
                      : 'text-[#4A4252] hover:text-[#1F1A24]'
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>{isBn ? 'সেলার লঞ্চপ্যাড ও ড্যাশবোর্ড' : 'Seller Launchpad & Dashboard'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('admin')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    workspaceTab === 'admin'
                      ? 'bg-[#3E274B] text-white shadow-xs'
                      : 'text-[#4A4252] hover:text-[#1F1A24]'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>
                    {isBn ? 'মার্কেটপ্লেস অ্যাডমিন' : 'Marketplace Admin'}
                    {pendingProducts.length > 0 ? ` (${pendingProducts.length})` : ''}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="relative h-60 sm:h-68 overflow-hidden rounded-2xl border border-white/80 shadow-md bg-[#F5F2F8]">
              <img
                src="/src/assets/images/herbusiness_artisan_workshop_1795864109986.jpg"
                alt="Bangladeshi woman entrepreneur crafting reusable hygiene products"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F1A24]/80 via-[#1F1A24]/35 to-transparent p-4 text-white">
                <div className="text-[11px] uppercase tracking-wider text-[#E6DDF0] font-semibold">
                  {isBn ? 'সংযুক্ত ইকোসিস্টেম' : 'Connected to HerCare'}
                </div>
                <div className="text-sm font-semibold tabular-nums">
                  {isBn
                    ? `${sellers.length} নিবন্ধিত উদ্যোগ · ${products.length} লাইভ পণ্য`
                    : `${sellers.length} Registered Venture(s) · ${products.length} Live Products`}
                </div>
              </div>
            </div>
          </div>
        </section>

        {workspaceTab === 'seller' ? (
          <>
            {/* 3-Step Launchpad + Interactive Animated Flow Diagram */}
            <section ref={launchpadRef} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  {
                    step: 'Step 1',
                    titleEn: 'Register Your Business',
                    titleBn: 'আপনার ব্যবসা নিবন্ধন করুন',
                    descEn: 'Complete a guided 3-step business profile with category, district, and story.',
                    descBn: 'ধাপে ধাপে আপনার ব্যবসার ক্যাটাগরি, জেলা ও গল্প যোগ করুন।',
                    tab: 'business' as SellerTab,
                  },
                  {
                    step: 'Step 2',
                    titleEn: 'Add Your Products',
                    titleBn: 'আপনার পণ্য যুক্ত করুন',
                    descEn: 'Upload clear packaging photos, set transparent BDT prices, save drafts or submit.',
                    descBn: 'পরিষ্কার ছবি, মূল্য ও বিবরণ দিয়ে খসড়া সংরক্ষণ বা অনুমোদনের জন্য জমা দিন।',
                    tab: 'products' as SellerTab,
                  },
                  {
                    step: 'Step 3',
                    titleEn: 'Reach Customers Through HERORA Marketplace',
                    titleBn: 'হারোরা মার্কেটপ্লেসে ক্রেতাদের কাছে পৌঁছান',
                    descEn: 'Once approved, products go live in HerCare Marketplace for buyers across Bangladesh.',
                    descBn: 'অনুমোদনের পর পণ্য সরাসরি হারকেয়ার মার্কেটপ্লেসে প্রকাশিত হয়।',
                    tab: 'overview' as SellerTab,
                  },
                ].map((item, idx) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      if (idx === 2) navigate('hercare');
                      else jumpToSellerTab(item.tab);
                    }}
                    className="glass-card card-3d-hover rounded-2xl p-5 text-left space-y-2 transition-all hover:border-[#CBBAD8]"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#3D6B58]">
                      {item.step}
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                      {isBn ? item.titleBn : item.titleEn}
                    </h2>
                    <p className="text-xs text-[#5A5063] leading-relaxed">
                      {isBn ? item.descBn : item.descEn}
                    </p>
                  </button>
                ))}
              </div>

              {/* Interactive Animated Ecosystem Flow Diagram */}
              <div className="glass-lavender rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                      {isBn
                        ? 'হারবিজনেস থেকে হারকেয়ার মার্কেটপ্লেস সংযোগ প্রবাহ'
                        : 'How HerBusiness Connects Directly to HerCare Marketplace'}
                    </h2>
                    <p className="text-xs text-[#5A5063] mt-0.5">
                      {isBn
                        ? 'প্রতিটি ধাপে ক্লিক করে দেখুন কীভাবে আপনার পণ্য ক্রেতার কাছে পৌঁছায়।'
                        : 'Select any stage below to see how your product moves cleanly from listing to customer delivery.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('hercare')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#D8D0E0] px-4 py-2 text-xs font-semibold text-[#6D4C7D] hover:border-[#6D4C7D] shrink-0"
                  >
                    <span>{isBn ? 'হারকেয়ার মার্কেটপ্লেস দেখুন' : 'Open HerCare Marketplace'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Flow Nodes */}
                <div className="grid gap-2 sm:grid-cols-5 items-stretch">
                  {FLOW_STAGES.map((stage, idx) => {
                    const active = activeFlowIdx === idx;
                    return (
                      <div key={stage.id} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveFlowIdx(idx)}
                          className={`w-full h-full rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? 'bg-[#6D4C7D] border-[#6D4C7D] text-white shadow-md -translate-y-0.5'
                              : 'bg-white/90 border-[#E2D8EB] text-[#1F1A24] hover:border-[#6D4C7D]/60'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-bold uppercase tracking-wider tabular-nums ${
                              active ? 'text-[#E6DDF0]' : 'text-[#3D6B58]'
                            }`}
                          >
                            0{idx + 1}
                          </div>
                          <div className="text-sm font-semibold mt-1">
                            {isBn ? stage.titleBn : stage.title}
                          </div>
                        </button>
                        {idx < FLOW_STAGES.length - 1 && (
                          <ArrowRight className="hidden sm:block h-4 w-4 text-[#6D4C7D] shrink-0 animate-pulse" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-white/90 border border-[#E2D8EB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[#3E274B]">
                      {isBn ? FLOW_STAGES[activeFlowIdx].titleBn : FLOW_STAGES[activeFlowIdx].title}
                    </div>
                    <p className="text-[#4A4252]">
                      {isBn ? FLOW_STAGES[activeFlowIdx].descBn : FLOW_STAGES[activeFlowIdx].desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeFlowIdx <= 1) jumpToSellerTab('business');
                        else if (activeFlowIdx === 2) jumpToSellerTab('products');
                        else navigate('hercare');
                      }}
                      className="rounded-xl bg-[#3D6B58] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2F5545]"
                    >
                      {activeFlowIdx <= 1
                        ? 'Go to My Business'
                        : activeFlowIdx === 2
                        ? 'Manage My Products'
                        : 'Browse HerCare'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 8-Tab Seller Dashboard */}
            <section ref={dashboardRef} className="space-y-6">
              {/* Clean Glass Tab Bar */}
              <div className="glass-card rounded-2xl p-2 overflow-x-auto">
                <nav
                  aria-label="Seller dashboard sections"
                  className="flex items-center gap-1 min-w-max"
                >
                  {sellerNavItems.map((item) => {
                    const active = sellerTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSellerTab(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[#6D4C7D] text-white shadow-xs'
                            : 'text-[#4A4252] hover:bg-[#F5F2F8] hover:text-[#1F1A24]'
                        }`}
                      >
                        {item.icon}
                        <span>{isBn ? item.labelBn : item.labelEn}</span>
                        {item.count !== undefined && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                              active ? 'bg-white/20 text-white' : 'bg-[#EFEAF4] text-[#4A4252]'
                            }`}
                          >
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* TAB 1: OVERVIEW */}
              {sellerTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
                    <div className="glass-card rounded-2xl p-5">
                      <div className="text-xs text-[#6B6175]">
                        {isBn ? 'নিবন্ধিত সেলার প্রোফাইল' : 'Business Profiles'}
                      </div>
                      <div className="font-display text-2xl font-semibold text-[#1F1A24] mt-1">
                        {sellers.length}
                      </div>
                      <div className="text-[11px] text-[#3D6B58] mt-1">
                        {currentSeller
                          ? `Active: ${currentSeller.businessName}`
                          : 'No business profile registered yet'}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-5">
                      <div className="text-xs text-[#6B6175]">
                        {isBn ? 'আপনার তালিকাভুক্ত পণ্য' : 'Seller Products'}
                      </div>
                      <div className="font-display text-2xl font-semibold text-[#6D4C7D] mt-1">
                        {sellerCounts.total}
                      </div>
                      <div className="text-[11px] text-[#5A5063] mt-1">
                        {sellerCounts.approved} Published · {sellerCounts.pending} Under Review ·{' '}
                        {sellerCounts.draft} Draft
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-5">
                      <div className="text-xs text-[#6B6175]">
                        {isBn ? 'রেকর্ডকৃত অর্ডার' : 'Recorded Orders'}
                      </div>
                      <div className="font-display text-2xl font-semibold text-[#1F1A24] mt-1">
                        {orders.length}
                      </div>
                      <div className="text-[11px] text-[#5A5063] mt-1">
                        {orders.length === 0
                          ? 'No orders placed yet'
                          : `${totalUnitsOrdered} unit(s) ordered`}
                      </div>
                    </div>

                    <div className="glass-lavender rounded-2xl p-5">
                      <div className="text-xs text-[#6B6175]">
                        {isBn ? 'মোট অর্ডার মূল্য (ডেমো)' : 'Recorded Order Volume'}
                      </div>
                      <div className="font-display text-2xl font-semibold text-[#3E274B] mt-1">
                        ৳{totalOrderVolume}
                      </div>
                      <div className="text-[11px] text-[#5A5063] mt-1">
                        {orders.length === 0
                          ? 'Derived strictly from real orders'
                          : `${inquiries.length} customer message(s)`}
                      </div>
                    </div>
                  </div>

                  {/* Action Readiness Card */}
                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
                      <h3 className="font-display text-xl font-semibold text-[#1F1A24]">
                        {isBn ? 'আপনার পরবর্তী পদক্ষেপ' : 'Seller Launchpad Quick Actions'}
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setSellerTab('business')}
                          className="rounded-xl border border-[#E8E2EE] bg-white p-4 text-left hover:border-[#6D4C7D] space-y-1 transition-colors"
                        >
                          <div className="font-semibold text-sm text-[#1F1A24]">
                            1. Business Profile Wizard
                          </div>
                          <p className="text-[#5A5063]">
                            Register or review your women-led business story, district, and category.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSellerTab('products')}
                          className="rounded-xl border border-[#E8E2EE] bg-white p-4 text-left hover:border-[#6D4C7D] space-y-1 transition-colors"
                        >
                          <div className="font-semibold text-sm text-[#1F1A24]">
                            2. Add Products & Photos
                          </div>
                          <p className="text-[#5A5063]">
                            Create drafts, upload multi-angle images, and submit listings for approval.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSellerTab('grow')}
                          className="rounded-xl border border-[#E8E2EE] bg-white p-4 text-left hover:border-[#3D6B58] space-y-1 transition-colors"
                        >
                          <div className="font-semibold text-sm text-[#1F1A24]">
                            3. Grow With HERORA
                          </div>
                          <p className="text-[#5A5063]">
                            Explore practical guides on pricing, packaging photography, and buyer trust.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('hercare')}
                          className="rounded-xl border border-[#C6DFD0] bg-[#EFF5F1] p-4 text-left hover:border-[#3D6B58] space-y-1 transition-colors"
                        >
                          <div className="font-semibold text-sm text-[#2F5B48] flex items-center justify-between">
                            <span>4. Live HerCare Storefront</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </div>
                          <p className="text-[#2F5B48]/90">
                            See how approved seller products appear to shoppers across Bangladesh.
                          </p>
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
                          {isBn ? 'সাম্প্রতিক ক্রেতার বার্তা' : 'Recent Customer Messages'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setSellerTab('messages')}
                          className="text-xs font-semibold text-[#6D4C7D] hover:underline"
                        >
                          View all →
                        </button>
                      </div>
                      {inquiries.length === 0 ? (
                        <div className="rounded-xl bg-[#FAF8FC] border border-[#EFEAF4] p-4 text-xs text-[#6B6175]">
                          No customer inquiries yet. When buyers tap “Contact Seller” on a product in
                          HerCare Marketplace, their questions appear here.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {inquiries.slice(0, 3).map((inq) => (
                            <div
                              key={inq.id}
                              className="rounded-xl bg-[#FAF8FC] border border-[#EFEAF4] p-3 text-xs space-y-1"
                            >
                              <div className="font-semibold text-[#1F1A24]">
                                {inq.senderName} · {inq.senderPhone}
                              </div>
                              {inq.productName && (
                                <div className="text-[#6D4C7D] font-medium">Re: {inq.productName}</div>
                              )}
                              <p className="text-[#4A4252] line-clamp-2">{inq.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: MY BUSINESS (STEP-BY-STEP REGISTRATION + DIRECTORY) */}
              {sellerTab === 'business' && (
                <div className="space-y-8">
                  <form
                    onSubmit={handleSellerSubmit}
                    className="glass-card rounded-3xl p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFEAF4] pb-4">
                      <div>
                        <div className="text-xs font-semibold text-[#6D4C7D]">
                          {isBn ? 'ধাপে ধাপে সেলার নিবন্ধন' : 'Guided 3-Step Business Registration'}
                        </div>
                        <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
                          {isBn ? 'আপনার নারী-নেতৃত্বাধীন ব্যবসা নিবন্ধন করুন' : 'Register Your Women-Led Business'}
                        </h2>
                      </div>

                      {/* Step Progress Indicator */}
                      <div className="flex items-center gap-2 text-xs tabular-nums">
                        {([1, 2, 3] as const).map((stepNum) => (
                          <button
                            key={stepNum}
                            type="button"
                            onClick={() => setRegStep(stepNum)}
                            className={`rounded-xl px-3 py-1.5 font-semibold border transition-colors ${
                              regStep === stepNum
                                ? 'bg-[#6D4C7D] border-[#6D4C7D] text-white'
                                : regStep > stepNum
                                ? 'bg-[#EFF5F1] border-[#C6DFD0] text-[#2F5B48]'
                                : 'bg-white border-[#E8E2EE] text-[#6B6175]'
                            }`}
                          >
                            Step {stepNum}/3
                          </button>
                        ))}
                      </div>
                    </div>

                    {sellerNotice && (
                      <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-4 text-xs text-[#2F5B48] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>{sellerNotice}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSellerTab('products')}
                          className="rounded-lg bg-[#2F5B48] px-3 py-1.5 font-semibold text-white shrink-0"
                        >
                          Add Product →
                        </button>
                      </div>
                    )}

                    {regStep === 1 && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-[#4A4252] mb-1">
                              Business / Brand Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={businessName}
                              onChange={(e) => setBusinessName(e.target.value)}
                              placeholder="e.g. Shakti Eco Studio"
                              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#4A4252] mb-1">
                              Founder / Owner Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={ownerName}
                              onChange={(e) => setOwnerName(e.target.value)}
                              placeholder="e.g. Nusrat Jahan"
                              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#4A4252] mb-1.5">
                            Business Category *
                          </label>
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {BUSINESS_CATEGORIES.map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setFocusCategory(cat)}
                                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                  focusCategory === cat
                                    ? 'bg-[#F5F2F8] border-[#6D4C7D] text-[#3E274B]'
                                    : 'bg-white border-[#E8E2EE] text-[#4A4252] hover:border-[#CBBAD8]'
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="button"
                            onClick={() => setRegStep(2)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4C7D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B3D6A]"
                          >
                            <span>Continue to Contact & Location</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {regStep === 2 && (
                      <div className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-[#4A4252] mb-1">
                              Business Phone Number (Bangladesh)
                            </label>
                            <input
                              type="tel"
                              value={sellerPhone}
                              onChange={(e) => setSellerPhone(e.target.value)}
                              placeholder="017XXXXXXXX"
                              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#4A4252] mb-1">
                              District / Location
                            </label>
                            <select
                              value={district}
                              onChange={(e) => setDistrict(e.target.value)}
                              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                            >
                              {BD_DISTRICTS.map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#4A4252] mb-1">
                            Optional Social Page or Website Link
                          </label>
                          <input
                            type="url"
                            value={websiteOrSocial}
                            onChange={(e) => setWebsiteOrSocial(e.target.value)}
                            placeholder="https://facebook.com/yourbusiness or https://..."
                            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                          />
                        </div>

                        <div className="flex justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => setRegStep(1)}
                            className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#4A4252]"
                          >
                            ← Back
                          </button>
                          <button
                            type="button"
                            onClick={() => setRegStep(3)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4C7D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B3D6A]"
                          >
                            <span>Continue to Story & Logo</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {regStep === 3 && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-[#4A4252] mb-1">
                            Business Story & Hygiene Quality Standards
                          </label>
                          <textarea
                            rows={3}
                            value={story}
                            onChange={(e) => setStory(e.target.value)}
                            placeholder="Share how your business started, who makes your products, and how you maintain quality & hygiene..."
                            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 items-center">
                          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#6D4C7D] bg-white py-3 px-4 text-xs font-medium text-[#6D4C7D] cursor-pointer">
                            <ImagePlus className="h-4 w-4" />
                            <span>
                              {sellerLogoUrl ? 'Brand Logo Selected ✓' : 'Upload Optional Logo / Cover'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                readFileAsDataUrl(e.target.files?.[0], (url) => setSellerLogoUrl(url))
                              }
                            />
                          </label>
                          <input
                            type="url"
                            value={sellerLogoUrl.startsWith('data:') ? '' : sellerLogoUrl}
                            onChange={(e) => setSellerLogoUrl(e.target.value)}
                            placeholder="Or paste logo image URL..."
                            className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-xs"
                          />
                        </div>

                        {/* Preview Summary */}
                        <div className="rounded-2xl bg-[#FAF8FC] border border-[#E8E2EE] p-4 text-xs space-y-1">
                          <div className="font-semibold text-[#3E274B]">Application Review</div>
                          <div className="text-[#4A4252]">
                            <strong>Business:</strong> {businessName || '—'} ·{' '}
                            <strong>Founder:</strong> {ownerName || '—'} ·{' '}
                            <strong>District:</strong> {district}
                          </div>
                          <div className="text-[#5A5063]">
                            <strong>Category:</strong> {focusCategory}
                          </div>
                        </div>

                        <div className="flex justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => setRegStep(2)}
                            className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#4A4252]"
                          >
                            ← Back
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#3D6B58] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2F5545]"
                          >
                            <Check className="h-4 w-4" />
                            <span>{isBn ? 'আবেদন জমা দিন' : 'Submit Business Registration'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </form>

                  {/* Registered Businesses Directory */}
                  <div className="glass-card rounded-3xl p-6 space-y-4">
                    <h3 className="font-display text-xl font-semibold text-[#1F1A24]">
                      {isBn
                        ? 'নিবন্ধিত নারী-নেতৃত্বাধীন উদ্যোগ ও যাচাই অবস্থা'
                        : 'Women-Led Business Directory & Verification Status'}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {sellers.map((s) => {
                        const status = s.verificationStatus || (s.verifiedPartner ? 'verified' : 'pending');
                        return (
                          <div
                            key={s.id}
                            className="rounded-2xl border border-[#EFEAF4] bg-white p-4 space-y-2.5 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {s.logoUrl ? (
                                  <img
                                    src={s.logoUrl}
                                    alt={s.businessName}
                                    className="h-10 w-10 rounded-xl object-cover border border-[#EFEAF4] shrink-0"
                                  />
                                ) : (
                                  <div className="h-10 w-10 rounded-xl bg-[#F5F2F8] text-[#6D4C7D] font-semibold flex items-center justify-center shrink-0">
                                    {s.businessName.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-[#1F1A24] truncate">
                                    {s.businessName}
                                  </div>
                                  <div className="text-[#6B6175] truncate">
                                    {s.ownerName} · {s.district}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold shrink-0 ${
                                  status === 'verified'
                                    ? 'bg-[#EFF5F1] text-[#2F5B48]'
                                    : status === 'rejected'
                                    ? 'bg-[#FDF2F4] text-[#9E3249]'
                                    : 'bg-[#FDF4E7] text-[#6B4A1B]'
                                }`}
                              >
                                {status === 'verified'
                                  ? 'Verified'
                                  : status === 'rejected'
                                  ? 'Rejected'
                                  : 'Pending'}
                              </span>
                            </div>
                            <div className="text-[11px] font-medium text-[#6D4C7D]">
                              {s.focusCategory}
                            </div>
                            {s.story && <p className="text-[#4A4252] line-clamp-2">{s.story}</p>}
                            {s.websiteOrSocial && (
                              <a
                                href={s.websiteOrSocial}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#6D4C7D] font-medium hover:underline"
                              >
                                <span>Visit Business Link</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: MY PRODUCTS (ADD / DRAFT / MULTI-PHOTO / TRACK STATUS) */}
              {sellerTab === 'products' && (
                <div className="space-y-8">
                  <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAF4] pb-4">
                      <div>
                        <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                          {editingSellerProductId
                            ? isBn
                              ? 'পণ্য সম্পাদনা ও পুনরায় জমা দিন'
                              : 'Edit Listing & Resubmit'
                            : isBn
                            ? 'নতুন পণ্য যোগ করুন'
                            : 'Add Product to Your Storefront'}
                        </h2>
                        <p className="text-xs text-[#5A5063] mt-0.5">
                          {isBn
                            ? 'খসড়া হিসেবে সংরক্ষণ করুন অথবা অনুমোদনের জন্য জমা দিন। অনুমোদিত পণ্য সরাসরি HerCare মার্কেটপ্লেসে দেখাবে।'
                            : 'Save as Draft while preparing photos, or Submit for Approval to publish on HerCare Marketplace.'}
                        </p>
                      </div>
                      {editingSellerProductId && (
                        <button
                          type="button"
                          onClick={resetSellerProductForm}
                          className="rounded-xl border border-[#D8D0E0] px-3 py-1.5 text-xs font-medium text-[#4A4252]"
                        >
                          Cancel Editing
                        </button>
                      )}
                    </div>

                    {prodNotice && (
                      <div
                        className={`rounded-xl border p-3.5 text-xs flex items-center gap-2 ${
                          prodNotice.ok
                            ? 'bg-[#EFF5F1] border-[#C6DFD0] text-[#2F5B48]'
                            : 'bg-[#FDF2F4] border-[#F3CCD5] text-[#7D2437]'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{prodNotice.msg}</span>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Brand / Studio Name *
                        </label>
                        <input
                          type="text"
                          value={prodBrand}
                          onChange={(e) => setProdBrand(e.target.value)}
                          placeholder={currentSeller?.businessName || 'Your Brand Name'}
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Product Title *
                        </label>
                        <input
                          type="text"
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          placeholder="e.g. Organic Cotton Washable Pad Pack"
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Category
                        </label>
                        <select
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-xs"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {isBn ? c.labelBn : c.labelEn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Pack Size
                        </label>
                        <input
                          type="text"
                          value={prodPackSize}
                          onChange={(e) => setProdPackSize(e.target.value)}
                          placeholder="e.g. 4 Pads / 100ml"
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Price (BDT ৳)
                        </label>
                        <input
                          type="number"
                          min={20}
                          value={prodPrice}
                          onChange={(e) => setProdPrice(Number(e.target.value))}
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Inventory Qty
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={prodStockCount}
                          onChange={(e) => setProdStockCount(Number(e.target.value))}
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Description, Materials & Usage
                        </label>
                        <textarea
                          rows={2}
                          value={prodDesc}
                          onChange={(e) => setProdDesc(e.target.value)}
                          placeholder="Explain fabric/ingredients, sizing, and care guidance..."
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#4A4252] mb-1">
                          Key Material / Absorbent Spec
                        </label>
                        <textarea
                          rows={2}
                          value={prodSpecsAbsorbent}
                          onChange={(e) => setProdSpecsAbsorbent(e.target.value)}
                          placeholder="e.g. GOTS organic cotton top layer, breathable waterproof backing"
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>

                    {/* Multi-Photo Product Uploader */}
                    <div className="rounded-2xl bg-[#FAF8FC] border border-[#E8E2EE] p-4 space-y-3">
                      <div className="text-xs font-semibold text-[#3E274B]">
                        Product Photos ({prodGallery.length} added)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#6D4C7D] bg-white px-3.5 py-2 text-xs font-semibold text-[#6D4C7D] cursor-pointer">
                          <ImagePlus className="h-4 w-4" />
                          <span>Upload Photo File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              readFileAsDataUrl(e.target.files?.[0], (url) =>
                                setProdGallery((prev) => [...prev, url])
                              )
                            }
                          />
                        </label>
                        <input
                          type="url"
                          value={prodImageUrlInput}
                          onChange={(e) => setProdImageUrlInput(e.target.value)}
                          placeholder="Or paste photo URL..."
                          className="flex-1 min-w-[200px] rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!prodImageUrlInput.trim()) return;
                            setProdGallery((prev) => [...prev, prodImageUrlInput.trim()]);
                            setProdImageUrlInput('');
                          }}
                          className="rounded-xl bg-[#6D4C7D] px-3.5 py-2 text-xs font-semibold text-white"
                        >
                          Add Photo URL
                        </button>
                      </div>

                      {prodGallery.length > 0 && (
                        <div className="flex flex-wrap gap-2.5 pt-1">
                          {prodGallery.map((img, i) => (
                            <div
                              key={`${img.slice(0, 20)}-${i}`}
                              className="relative h-16 w-16 rounded-xl border border-[#D8D0E0] bg-white overflow-hidden"
                            >
                              <img src={img} alt="" className="h-full w-full object-contain p-1" />
                              <button
                                type="button"
                                onClick={() =>
                                  setProdGallery((prev) => prev.filter((_, idx) => idx !== i))
                                }
                                className="absolute top-0.5 right-0.5 rounded-full bg-black/70 text-white p-0.5"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSellerProductAction('draft')}
                        className="rounded-xl border border-[#6D4C7D] bg-white px-5 py-2.5 text-sm font-semibold text-[#6D4C7D] hover:bg-[#F5F2F8]"
                      >
                        {isBn ? 'খসড়া সংরক্ষণ (Save Draft)' : 'Save as Draft'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSellerProductAction('pending')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D6B58] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2F5545]"
                      >
                        <Send className="h-4 w-4" />
                        <span>
                          {editingSellerProductId
                            ? isBn
                              ? 'অনুমোদনের জন্য পুনরায় জমা দিন'
                              : 'Save & Submit for Approval'
                            : isBn
                            ? 'অনুমোদনের জন্য জমা দিন'
                            : 'Submit for Approval'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Seller Listings Status Tracker */}
                  <div className="glass-card rounded-3xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-xl font-semibold text-[#1F1A24]">
                        {isBn ? 'আপনার পণ্যের তালিকা ও অনুমোদন অবস্থা' : 'My Product Listings & Approval Status'}
                      </h3>
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {(['all', 'draft', 'pending', 'approved', 'rejected'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setSellerStatusFilter(st)}
                            className={`rounded-lg px-3 py-1.5 font-medium capitalize transition-colors ${
                              sellerStatusFilter === st
                                ? 'bg-[#6D4C7D] text-white'
                                : 'bg-[#F5F2F8] text-[#4A4252]'
                            }`}
                          >
                            {st === 'pending'
                              ? `Under Review (${sellerCounts.pending})`
                              : st === 'approved'
                              ? `Published (${sellerCounts.approved})`
                              : st === 'draft'
                              ? `Draft (${sellerCounts.draft})`
                              : st === 'rejected'
                              ? `Rejected (${sellerCounts.rejected})`
                              : `All (${sellerCounts.total})`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {visibleSellerProducts.length === 0 ? (
                      <div className="rounded-xl bg-[#FAF8FC] border border-[#EFEAF4] p-6 text-center text-xs text-[#6B6175]">
                        No seller products match this filter yet. Add a product above to get started.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {visibleSellerProducts.map((p) => {
                          const draftQty = stockDrafts[p.id] ?? p.stockCount ?? 0;
                          const status = p.approvalStatus ?? 'approved';
                          const badge = getStatusBadge(status);
                          return (
                            <div
                              key={p.id}
                              className="rounded-2xl border border-[#EFEAF4] bg-white p-4 space-y-3 text-xs"
                            >
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-16 h-14 rounded-xl overflow-hidden border border-[#EFEAF4] shrink-0 bg-[#FAF8FC]">
                                    <ProductImage src={p.imageUrl} alt={p.name} brand={p.brand} />
                                  </div>
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-semibold text-sm text-[#1F1A24] truncate">
                                        {p.name}
                                      </span>
                                      <span
                                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                                      >
                                        {badge.label}
                                      </span>
                                    </div>
                                    <div className="text-[#6B6175] tabular-nums">
                                      {p.brand} · ৳{p.priceBdt} · {p.sellerName}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  {status === 'draft' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        sellerUpdateProduct(p.id, { approvalStatus: 'pending' })
                                      }
                                      className="rounded-lg bg-[#3D6B58] px-3 py-1.5 font-semibold text-white hover:bg-[#2F5545]"
                                    >
                                      Submit for Approval
                                    </button>
                                  )}
                                  {status === 'approved' && (
                                    <button
                                      type="button"
                                      onClick={() => navigate('hercare', { productId: p.id })}
                                      className="inline-flex items-center gap-1 rounded-lg border border-[#C6DFD0] bg-[#EFF5F1] px-2.5 py-1.5 font-semibold text-[#2F5B48]"
                                    >
                                      <span>View in HerCare</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => loadSellerProductForEdit(p)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#D8D0E0] px-2.5 py-1.5 font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                    <span>{status === 'rejected' ? 'Edit & Resubmit' : 'Edit'}</span>
                                  </button>
                                  <select
                                    value={p.stockStatus}
                                    onChange={(e) =>
                                      updateProductInventory(
                                        p.id,
                                        e.target.value as HygieneProduct['stockStatus'],
                                        draftQty
                                      )
                                    }
                                    className="rounded-lg border border-[#D8D0E0] bg-white px-2.5 py-1.5"
                                  >
                                    <option value="in-stock">In Stock</option>
                                    <option value="low-stock">Low Stock</option>
                                    <option value="out-of-stock">Out of Stock</option>
                                  </select>
                                  <input
                                    type="number"
                                    min={0}
                                    value={draftQty}
                                    onChange={(e) =>
                                      setStockDrafts((prev) => ({
                                        ...prev,
                                        [p.id]: Number(e.target.value) || 0,
                                      }))
                                    }
                                    className="w-16 rounded-lg border border-[#D8D0E0] px-2 py-1.5 tabular-nums"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateProductInventory(p.id, p.stockStatus, draftQty)
                                    }
                                    className="rounded-lg bg-[#6D4C7D] px-3 py-1.5 font-semibold text-white hover:bg-[#5B3D6A]"
                                  >
                                    Save Stock
                                  </button>
                                  <label className="rounded-lg border border-[#D8D0E0] px-2.5 py-1.5 font-medium text-[#6D4C7D] cursor-pointer hover:bg-[#F5F2F8]">
                                    +Photo
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) =>
                                        readFileAsDataUrl(e.target.files?.[0], (url) =>
                                          updateProductImage(p.id, url)
                                        )
                                      }
                                    />
                                  </label>
                                </div>
                              </div>

                              {status === 'rejected' && (
                                <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] px-3.5 py-2.5 flex items-center justify-between gap-3 text-[#7D2437]">
                                  <div>
                                    <strong>Admin Feedback:</strong>{' '}
                                    {p.rejectionReason ||
                                      'Please verify packaging clarity, category, and pricing details, then resubmit.'}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => loadSellerProductForEdit(p)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#9E3249] px-3 py-1 font-semibold text-white shrink-0"
                                  >
                                    <RotateCcw className="h-3 w-3" />
                                    <span>Edit & Resubmit</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: ORDERS */}
              {sellerTab === 'orders' && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAF4] pb-4">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                        {isBn ? 'অর্ডার ব্যবস্থাপনা' : 'Customer Orders & Fulfillment'}
                      </h2>
                      <p className="text-xs text-[#6B6175] mt-0.5">
                        Orders submitted through HerCare Care Bag appear here immediately.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('hercare')}
                      className="rounded-xl border border-[#D8D0E0] px-3.5 py-2 text-xs font-semibold text-[#6D4C7D] hover:bg-[#F5F2F8]"
                    >
                      Open HerCare Storefront →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="rounded-2xl bg-[#FAF8FC] border border-[#EFEAF4] p-8 text-center space-y-2">
                      <ClipboardList className="h-8 w-8 text-[#6D4C7D] mx-auto" />
                      <div className="text-sm font-semibold text-[#1F1A24]">
                        No Orders Recorded Yet
                      </div>
                      <p className="text-xs text-[#6B6175] max-w-md mx-auto">
                        HERORA never displays synthetic placeholder orders. When customers submit an
                        order in HerCare Marketplace, you can acknowledge and track fulfillment here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="rounded-2xl border border-[#E8E2EE] bg-white p-4 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-[#1F1A24] tabular-nums">
                              {ord.id} · ৳{ord.totalBdt}
                            </span>
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                updateOrderStatus(ord.id, e.target.value as typeof ord.status)
                              }
                              className="rounded-lg border border-[#D8D0E0] bg-white px-2.5 py-1.5 font-medium"
                            >
                              <option value="demo-placed">Demo Placed</option>
                              <option value="acknowledged">Acknowledged</option>
                              <option value="fulfilled">Fulfilled</option>
                            </select>
                          </div>
                          <div className="text-[#5A5063]">
                            {ord.customerName} ({ord.customerPhone}) · {ord.deliveryArea} —{' '}
                            {ord.deliveryAddress}
                          </div>
                          <div className="text-[#6B6175]">
                            {ord.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: CUSTOMER MESSAGES */}
              {sellerTab === 'messages' && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="border-b border-[#EFEAF4] pb-4">
                    <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                      {isBn ? 'ক্রেতাদের জিজ্ঞাসা ও ইনবক্স' : 'Customer Messages & Product Inquiries'}
                    </h2>
                    <p className="text-xs text-[#6B6175] mt-0.5">
                      Direct questions sent by shoppers via HerCare product detail pages.
                    </p>
                  </div>
                  {inquiries.length === 0 ? (
                    <div className="rounded-2xl bg-[#FAF8FC] border border-[#EFEAF4] p-8 text-center space-y-2">
                      <MessageSquare className="h-8 w-8 text-[#6D4C7D] mx-auto" />
                      <div className="text-sm font-semibold text-[#1F1A24]">
                        No Customer Messages Yet
                      </div>
                      <p className="text-xs text-[#6B6175] max-w-md mx-auto">
                        When a buyer contacts a seller from a HerCare product page, their phone
                        number and question appear here so you can respond directly.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="rounded-2xl bg-white border border-[#E8E2EE] p-4 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-[#1F1A24]">
                              {inq.senderName}
                            </span>
                            <a
                              href={`tel:${inq.senderPhone}`}
                              className="font-semibold text-[#3D6B58] tabular-nums hover:underline"
                            >
                              {inq.senderPhone}
                            </a>
                          </div>
                          {inq.productName && (
                            <div className="text-[#6D4C7D] font-medium">
                              Product: {inq.productName}
                            </div>
                          )}
                          <p className="text-[#4A4252] leading-relaxed">{inq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: SALES INSIGHTS (HONEST DERIVED METRICS ONLY) */}
              {sellerTab === 'insights' && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
                  <div className="border-b border-[#EFEAF4] pb-4">
                    <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                      {isBn ? 'বাস্তব বিক্রয় ও অর্ডার বিশ্লেষণ' : 'Real Sales & Catalog Insights'}
                    </h2>
                    <p className="text-xs text-[#6B6175] mt-0.5">
                      Every number below is computed directly from recorded orders and live catalog
                      listings — never fabricated.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3 tabular-nums">
                    <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5">
                      <div className="text-xs text-[#6B6175]">Recorded Order Total</div>
                      <div className="font-display text-2xl font-semibold text-[#1F1A24] mt-1">
                        ৳{totalOrderVolume}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5">
                      <div className="text-xs text-[#6B6175]">Total Units Ordered</div>
                      <div className="font-display text-2xl font-semibold text-[#6D4C7D] mt-1">
                        {totalUnitsOrdered}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5">
                      <div className="text-xs text-[#6B6175]">Fulfilled Orders</div>
                      <div className="font-display text-2xl font-semibold text-[#3D6B58] mt-1">
                        {orders.filter((o) => o.status === 'fulfilled').length} / {orders.length}
                      </div>
                    </div>
                  </div>

                  {orders.length === 0 ? (
                    <div className="rounded-2xl bg-[#FAF8FC] border border-[#EFEAF4] p-6 text-xs text-[#5A5063]">
                      No sales data yet because 0 orders have been submitted so far. Once your
                      approved products receive orders in HerCare Marketplace, unit demand and
                      delivery area breakdowns appear here automatically.
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5 space-y-3 text-xs">
                      <div className="font-semibold text-sm text-[#1F1A24]">
                        Recent Delivery Areas
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {orders.map((o) => (
                          <div
                            key={o.id}
                            className="flex items-center justify-between rounded-xl bg-[#FAF8FC] px-3 py-2 tabular-nums"
                          >
                            <span>
                              {o.deliveryArea} · {o.items.length} item(s)
                            </span>
                            <span className="font-semibold text-[#3E274B]">৳{o.totalBdt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: GROW WITH HERORA + 6-STAGE JOURNEY */}
              {sellerTab === 'grow' && (
                <div className="space-y-8">
                  {/* Interactive 6-Stage Business Journey Visualization */}
                  <div className="glass-lavender rounded-3xl p-6 sm:p-8 space-y-5">
                    <div>
                      <div className="text-xs font-semibold text-[#3D6B58] uppercase tracking-wider">
                        6-Stage Entrepreneur Roadmap
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#1F1A24] mt-1">
                        {isBn
                          ? 'ধারণা থেকে ক্রেতার আস্থা: ৬ ধাপের ব্যবসা যাত্রা'
                          : 'Idea → Registration → Product Listing → Approval → Marketplace Launch → Customer Growth'}
                      </h2>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                      {GROWTH_JOURNEY_STAGES.map((stage, i) => {
                        const active = activeJourneyIdx === i;
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            onClick={() => setActiveJourneyIdx(i)}
                            className={`rounded-2xl border p-3.5 text-left transition-all ${
                              active
                                ? 'bg-[#3D6B58] border-[#3D6B58] text-white shadow-md -translate-y-0.5'
                                : 'bg-white border-[#E2D8EB] text-[#1F1A24] hover:border-[#3D6B58]/60'
                            }`}
                          >
                            <div
                              className={`text-[10px] font-bold tabular-nums ${
                                active ? 'text-[#C6DFD0]' : 'text-[#6D4C7D]'
                              }`}
                            >
                              {stage.step}
                            </div>
                            <div className="text-xs font-semibold mt-1">{stage.title}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="rounded-2xl bg-white border border-[#E2D8EB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[#1F1A24]">
                          Stage {GROWTH_JOURNEY_STAGES[activeJourneyIdx].step}:{' '}
                          {GROWTH_JOURNEY_STAGES[activeJourneyIdx].title}
                        </div>
                        <p className="text-[#4A4252]">
                          {GROWTH_JOURNEY_STAGES[activeJourneyIdx].summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const id = GROWTH_JOURNEY_STAGES[activeJourneyIdx].id;
                          if (id === 'idea') navigate('herlearn');
                          else if (id === 'registration') setSellerTab('business');
                          else if (id === 'listing' || id === 'approval') setSellerTab('products');
                          else if (id === 'launch') navigate('hercare');
                          else setSellerTab('messages');
                        }}
                        className="rounded-xl bg-[#6D4C7D] px-4 py-2.5 font-semibold text-white hover:bg-[#5B3D6A] shrink-0"
                      >
                        {GROWTH_JOURNEY_STAGES[activeJourneyIdx].actionLabel} →
                      </button>
                    </div>
                  </div>

                  {/* Practical Growth Guides */}
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[
                      {
                        icon: <Store className="h-5 w-5 text-[#6D4C7D]" />,
                        title: 'Profile Improvement',
                        desc: 'Share your founder story, district workshop standards, and clean production practices so buyers trust your brand immediately.',
                      },
                      {
                        icon: <ImagePlus className="h-5 w-5 text-[#3D6B58]" />,
                        title: 'Product Photography',
                        desc: 'Photograph full packaging in bright natural daylight against a clean neutral wall. Avoid cluttered backgrounds or cropped labels.',
                      },
                      {
                        icon: <Tag className="h-5 w-5 text-[#6D4C7D]" />,
                        title: 'Pricing & Pack Clarity',
                        desc: 'State exact unit counts (e.g., "4 Washable Pads" or "100 ml Bottle") and transparent BDT pricing tailored to Bangladesh shoppers.',
                      },
                      {
                        icon: <Lightbulb className="h-5 w-5 text-[#8A5A19]" />,
                        title: 'Marketing Guidance',
                        desc: 'Link your verified social page in My Business and keep stock levels accurate so repeat customers return reliably.',
                      },
                      {
                        icon: <BarChart3 className="h-5 w-5 text-[#3D6B58]" />,
                        title: 'Basic Sales Insights',
                        desc: 'Review recorded order delivery areas in Sales Insights to understand which districts order your bundles most often.',
                      },
                      {
                        icon: <BookOpen className="h-5 w-5 text-[#6D4C7D]" />,
                        title: 'Customer Feedback & Learning',
                        desc: 'Answer product questions quickly in Customer Messages and explore HerLearn hygiene literacy to answer common buyer doubts.',
                      },
                    ].map((card) => (
                      <div key={card.title} className="glass-card rounded-2xl p-5 space-y-2.5">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F2F8]">
                          {card.icon}
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
                          {card.title}
                        </h3>
                        <p className="text-xs text-[#5A5063] leading-relaxed">{card.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 8: SETTINGS */}
              {sellerTab === 'settings' && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
                  <div className="border-b border-[#EFEAF4] pb-4">
                    <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                      {isBn ? 'সেলার স্টুডিও সেটিংস' : 'Seller Studio Settings'}
                    </h2>
                    <p className="text-xs text-[#6B6175] mt-0.5">
                      Choose which registered business profile is active when creating new product
                      listings.
                    </p>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-3">
                      <label className="block text-xs font-semibold text-[#3E274B]">
                        Active Business Profile for New Listings
                      </label>
                      {sellers.length === 0 ? (
                        <div className="rounded-xl bg-[#FAF8FC] border border-[#EFEAF4] p-4 text-xs text-[#6B6175]">
                          No registered business profile yet. Register one in My Business first.
                        </div>
                      ) : (
                        <select
                          value={currentSeller?.id || ''}
                          onChange={(e) => setActiveSellerId(e.target.value)}
                          className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                        >
                          {sellers.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.businessName} ({s.district} ·{' '}
                              {s.verificationStatus || (s.verifiedPartner ? 'verified' : 'pending')})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="rounded-2xl bg-[#F5F2F8] border border-[#E2D8EB] p-4 space-y-2 text-xs text-[#4A4252]">
                      <div className="font-semibold text-[#3E274B] flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5" />
                        <span>Marketplace Integrity & Privacy</span>
                      </div>
                      <p>
                        Seller profiles and listings are separate from private user health modules
                        (HerCycle & HerEmergency), which remain stored exclusively on each user’s
                        personal device.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </>
        ) : (
          /* MARKETPLACE ADMIN DASHBOARD */
          <div className="space-y-8">
            {!isAdmin ? (
              <form
                onSubmit={handleAdminSignIn}
                className="mx-auto max-w-md glass-card rounded-3xl p-6 sm:p-8 space-y-4"
              >
                <div className="flex items-center gap-2.5 text-[#3E274B]">
                  <Lock className="h-5 w-5 text-[#6D4C7D]" />
                  <h2 className="font-display text-xl font-semibold">
                    {isBn ? 'অ্যাডমিন প্রমাণীকরণ প্রয়োজন' : 'Marketplace Admin Authentication'}
                  </h2>
                </div>
                <p className="text-xs text-[#5A5063] leading-relaxed">
                  {isBn
                    ? 'পণ্য যোগ, সম্পাদনা, মুছে ফেলা, ছবি ব্যবস্থাপনা এবং সেলার আবেদন অনুমোদনের জন্য সার্ভার-কনফিগারকৃত অ্যাডমিন পাসকোড দিন।'
                    : 'Sign in with the server-configured admin passcode (HERORA_ADMIN_PASSCODE) to add, edit, or delete products, approve seller listings, and verify women-led businesses.'}
                </p>
                {adminLoginError && (
                  <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] p-3 text-xs text-[#9E3249]">
                    {adminLoginError}
                  </div>
                )}
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter Admin Passcode"
                  className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="w-full rounded-xl bg-[#3E274B] py-2.5 text-sm font-semibold text-white hover:bg-[#2F1D3A] disabled:opacity-60"
                >
                  {adminBusy ? 'Verifying...' : isBn ? 'অ্যাডমিন সাইন ইন' : 'Sign In to Admin Portal'}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl glass-lavender px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAdminTab('products')}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                        adminTab === 'products' ? 'bg-[#3E274B] text-white' : 'bg-white text-[#4A4252]'
                      }`}
                    >
                      Products & Images ({allCatalogProducts.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('approvals')}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                        adminTab === 'approvals' ? 'bg-[#3E274B] text-white' : 'bg-white text-[#4A4252]'
                      }`}
                    >
                      Approvals & Sellers ({pendingProducts.length} pending)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('taxonomy')}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                        adminTab === 'taxonomy' ? 'bg-[#3E274B] text-white' : 'bg-white text-[#4A4252]'
                      }`}
                    >
                      Categories & Brands ({categories.length} / {brands.length})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={adminLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D0E0] bg-white px-3 py-1.5 text-xs font-medium text-[#9E3249] hover:bg-[#FDF2F4]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                {adminFeedback && (
                  <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] px-4 py-3 text-xs text-[#2F5B48] flex items-center justify-between">
                    <span>{adminFeedback}</span>
                    <button type="button" onClick={() => setAdminFeedback(null)}>
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {adminTab === 'products' && (
                  <div className="space-y-8">
                    <form
                      onSubmit={handleAdminCreateProduct}
                      className="glass-card rounded-2xl p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                        Add New Product to Marketplace
                      </h2>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <input
                          type="text"
                          required
                          value={newAdmName}
                          onChange={(e) => setNewAdmName(e.target.value)}
                          placeholder="Product Name (English)"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={newAdmNameBn}
                          onChange={(e) => setNewAdmNameBn(e.target.value)}
                          placeholder="Product Name (Bangla optional)"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          required
                          value={newAdmBrand}
                          onChange={(e) => setNewAdmBrand(e.target.value)}
                          placeholder="Brand"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                        />
                        <select
                          value={newAdmCategory}
                          onChange={(e) => setNewAdmCategory(e.target.value as ProductCategory)}
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.labelEn}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <input
                          type="text"
                          value={newAdmPack}
                          onChange={(e) => setNewAdmPack(e.target.value)}
                          placeholder="Pack Size"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="number"
                          min={1}
                          value={newAdmPrice}
                          onChange={(e) => setNewAdmPrice(Number(e.target.value))}
                          placeholder="Price BDT"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm tabular-nums"
                        />
                        <input
                          type="number"
                          min={0}
                          value={newAdmStockCount}
                          onChange={(e) => setNewAdmStockCount(Number(e.target.value))}
                          placeholder="Inventory Qty"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm tabular-nums"
                        />
                        <select
                          value={newAdmStockStatus}
                          onChange={(e) =>
                            setNewAdmStockStatus(e.target.value as HygieneProduct['stockStatus'])
                          }
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        >
                          <option value="in-stock">In Stock</option>
                          <option value="low-stock">Low Stock</option>
                          <option value="out-of-stock">Out of Stock</option>
                        </select>
                        <select
                          value={newAdmFlow}
                          onChange={(e) =>
                            setNewAdmFlow(e.target.value as HygieneProduct['flowLevel'])
                          }
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        >
                          <option value="Regular">Regular</option>
                          <option value="Heavy">Heavy</option>
                          <option value="Overnight">Overnight</option>
                          <option value="Light">Light</option>
                          <option value="All Flows">All Flows</option>
                        </select>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={newAdmImgUrl}
                          onChange={(e) => setNewAdmImgUrl(e.target.value)}
                          placeholder="Primary Image URL or Upload below"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={newAdmGalleryInput}
                          onChange={(e) => setNewAdmGalleryInput(e.target.value)}
                          placeholder="Additional Gallery URLs (comma-separated)"
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A4252]">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-[#D8D0E0] bg-white px-3 py-1.5 text-[#6D4C7D]">
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>Upload Primary Image File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              readFileAsDataUrl(e.target.files?.[0], (url) => setNewAdmImgUrl(url))
                            }
                          />
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newAdmReusable}
                            onChange={(e) => setNewAdmReusable(e.target.checked)}
                            className="accent-[#6D4C7D]"
                          />
                          <span>Reusable / Eco</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newAdmIsDemo}
                            onChange={(e) => setNewAdmIsDemo(e.target.checked)}
                            className="accent-[#6D4C7D]"
                          />
                          <span>Mark as Demo Listing</span>
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        value={newAdmDesc}
                        onChange={(e) => setNewAdmDesc(e.target.value)}
                        placeholder="Product description..."
                        className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4C7D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B3D6A]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Publish Admin Product</span>
                      </button>
                    </form>

                    <div className="glass-card rounded-2xl p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                          Manage Catalog Products ({filteredAdminProducts.length})
                        </h2>
                        <input
                          type="text"
                          value={adminProductSearch}
                          onChange={(e) => setAdminProductSearch(e.target.value)}
                          placeholder="Search products or brand..."
                          className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs w-64"
                        />
                      </div>
                      <div className="divide-y divide-[#EFEAF4]">
                        {filteredAdminProducts.map((p) => (
                          <div
                            key={p.id}
                            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-14 h-12 rounded-lg overflow-hidden border border-[#EFEAF4] shrink-0 bg-[#FAF8FC]">
                                <ProductImage src={p.imageUrl} alt={p.name} brand={p.brand} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-sm text-[#1F1A24] truncate">
                                  {p.name}
                                </div>
                                <div className="text-[#6B6175] tabular-nums">
                                  {p.brand} · {p.category} · ৳{p.priceBdt} · Stock: {p.stockStatus} (
                                  {p.stockCount ?? '—'}) · Status: {p.approvalStatus ?? 'approved'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct({ ...p });
                                  setEditGalleryInput('');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D0E0] bg-white px-3 py-1.5 font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                                <span>Edit / Images</span>
                              </button>
                              {confirmDeleteId === p.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const res = await adminDeleteProduct(p.id);
                                      setConfirmDeleteId(null);
                                      if (res.ok) setAdminFeedback(`Deleted "${p.name}".`);
                                    }}
                                    className="rounded-lg bg-[#9E3249] px-2.5 py-1.5 font-semibold text-white"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="rounded-lg border border-[#D8D0E0] px-2 py-1.5"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  aria-label={`Delete ${p.name}`}
                                  className="rounded-lg border border-[#E8E2EE] p-1.5 text-[#9E3249] hover:bg-[#FDF2F4]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {adminTab === 'approvals' && (
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div className="glass-card rounded-2xl p-6 space-y-4">
                      <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                        Seller Product Approval Queue ({pendingProducts.length})
                      </h2>
                      {pendingProducts.length === 0 ? (
                        <p className="text-xs text-[#6B6175]">No pending seller products in queue.</p>
                      ) : (
                        <div className="space-y-3">
                          {pendingProducts.map((p) => (
                            <div
                              key={p.id}
                              className="rounded-xl border border-[#EFEAF4] bg-white p-4 space-y-2.5 text-xs"
                            >
                              <div className="flex items-start gap-3">
                                <div className="h-14 w-14 rounded-lg border border-[#EFEAF4] bg-[#FAF8FC] overflow-hidden shrink-0">
                                  <ProductImage src={p.imageUrl} alt={p.name} brand={p.brand} />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-sm text-[#1F1A24]">{p.name}</div>
                                  <div className="text-[#6B6175] tabular-nums">
                                    {p.brand} · {p.category} · ৳{p.priceBdt} · Seller: {p.sellerName}
                                  </div>
                                  <p className="text-[#4A4252] mt-1">{p.description}</p>
                                </div>
                              </div>
                              <input
                                type="text"
                                value={rejectionReasons[p.id] || ''}
                                onChange={(e) =>
                                  setRejectionReasons((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                                placeholder="Optional rejection feedback for seller..."
                                className="w-full rounded-lg border border-[#D8D0E0] px-2.5 py-1.5 text-xs"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminUpdateProduct(p.id, {
                                      approvalStatus: 'approved',
                                      rejectionReason: '',
                                    });
                                    setAdminFeedback(
                                      `Approved "${p.name}". Now live in HerCare Marketplace.`
                                    );
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#3D6B58] px-3 py-1.5 font-semibold text-white"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Approve & Publish</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminUpdateProduct(p.id, {
                                      approvalStatus: 'rejected',
                                      rejectionReason:
                                        rejectionReasons[p.id]?.trim() ||
                                        'Please update packaging photo or pricing details and resubmit.',
                                    });
                                    setAdminFeedback(`Rejected "${p.name}" with seller feedback.`);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#F3CCD5] bg-[#FDF2F4] px-3 py-1.5 font-semibold text-[#9E3249]"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  <span>Reject</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="glass-card rounded-2xl p-6 space-y-4">
                      <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                        Women-Led Seller Applications ({sellers.length})
                      </h2>
                      <div className="space-y-3">
                        {sellers.map((s) => {
                          const status =
                            s.verificationStatus || (s.verifiedPartner ? 'verified' : 'pending');
                          return (
                            <div
                              key={s.id}
                              className="rounded-xl border border-[#EFEAF4] bg-white p-4 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-semibold text-sm text-[#1F1A24]">
                                  {s.businessName}
                                </div>
                                <span className="font-semibold text-[#6D4C7D] uppercase text-[10px]">
                                  {status}
                                </span>
                              </div>
                              <div className="text-[#6B6175]">
                                {s.ownerName} · {s.district} · {s.phone}
                              </div>
                              <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminVerifySeller(s.id, 'verified');
                                    setAdminFeedback(`Verified seller "${s.businessName}".`);
                                  }}
                                  className="rounded-lg bg-[#3D6B58] px-3 py-1.5 font-semibold text-white"
                                >
                                  Verify Seller
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminVerifySeller(s.id, 'pending');
                                    setAdminFeedback(`Set "${s.businessName}" to pending.`);
                                  }}
                                  className="rounded-lg border border-[#D8D0E0] px-3 py-1.5 font-medium"
                                >
                                  Set Pending
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await adminVerifySeller(s.id, 'rejected');
                                    setAdminFeedback(`Rejected "${s.businessName}".`);
                                  }}
                                  className="rounded-lg border border-[#F3CCD5] bg-[#FDF2F4] px-3 py-1.5 font-semibold text-[#9E3249]"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {adminTab === 'taxonomy' && (
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div className="glass-card rounded-2xl p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-[#6D4C7D]" />
                        <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                          Marketplace Categories ({categories.length})
                        </h2>
                      </div>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newCatId.trim() || !newCatLabelEn.trim()) return;
                          const cat: CategoryMeta = {
                            id: newCatId.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
                            labelEn: newCatLabelEn.trim(),
                            labelBn: newCatLabelBn.trim() || newCatLabelEn.trim(),
                            descEn: newCatDescEn.trim() || 'Custom marketplace category',
                            descBn: newCatDescEn.trim() || 'কাস্টম ক্যাটাগরি',
                            custom: true,
                          };
                          const res = await adminAddCategory(cat);
                          if (res.ok) {
                            setNewCatId('');
                            setNewCatLabelEn('');
                            setNewCatLabelBn('');
                            setNewCatDescEn('');
                            setAdminFeedback(`Added category "${cat.labelEn}".`);
                          }
                        }}
                        className="space-y-2.5 border-b border-[#EFEAF4] pb-4"
                      >
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            required
                            value={newCatId}
                            onChange={(e) => setNewCatId(e.target.value)}
                            placeholder="Category slug (e.g. teen-kits)"
                            className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            required
                            value={newCatLabelEn}
                            onChange={(e) => setNewCatLabelEn(e.target.value)}
                            placeholder="Display Name (EN)"
                            className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={newCatLabelBn}
                            onChange={(e) => setNewCatLabelBn(e.target.value)}
                            placeholder="Display Name (BN)"
                            className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            value={newCatDescEn}
                            onChange={(e) => setNewCatDescEn(e.target.value)}
                            placeholder="Short description"
                            className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="rounded-xl bg-[#6D4C7D] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Add Category
                        </button>
                      </form>
                      <div className="grid gap-2 sm:grid-cols-2 text-xs">
                        {categories.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-lg bg-white border border-[#EFEAF4] p-2.5"
                          >
                            <div className="font-semibold text-[#1F1A24]">{c.labelEn}</div>
                            <div className="text-[#6B6175]">{c.id}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-6 space-y-4 h-fit">
                      <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
                        Marketplace Brands ({brands.length})
                      </h2>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newBrandName.trim()) return;
                          const res = await adminAddBrand(newBrandName.trim());
                          if (res.ok) {
                            setAdminFeedback(`Added brand "${newBrandName.trim()}".`);
                            setNewBrandName('');
                          }
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          required
                          value={newBrandName}
                          onChange={(e) => setNewBrandName(e.target.value)}
                          placeholder="New brand name..."
                          className="flex-1 rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-[#6D4C7D] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Add Brand
                        </button>
                      </form>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {brands.map((b) => (
                          <span
                            key={b}
                            className="rounded-lg bg-white border border-[#E8E2EE] px-3 py-1.5 font-medium text-[#3E274B]"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Admin Edit Product & Gallery Modal */}
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <form
              onSubmit={handleSaveEditedProduct}
              className="w-full max-w-2xl rounded-3xl bg-[#FCFBF9] border border-[#E8E2EE] p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#E8E2EE] pb-3">
                <h3 className="font-display text-xl font-semibold text-[#1F1A24]">
                  Edit Product & Images
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-lg border border-[#E8E2EE] p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.brand}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, brand: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Price (BDT)</label>
                  <input
                    type="number"
                    min={1}
                    value={editingProduct.priceBdt}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, priceBdt: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Inventory Count</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.stockCount ?? 0}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stockCount: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Stock Status</label>
                  <select
                    value={editingProduct.stockStatus}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stockStatus: e.target.value as HygieneProduct['stockStatus'],
                      })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="in-stock">In Stock</option>
                    <option value="low-stock">Low Stock</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Approval</label>
                  <select
                    value={editingProduct.approvalStatus ?? 'approved'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        approvalStatus: e.target.value as HygieneProduct['approvalStatus'],
                      })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="draft">Draft</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {editingProduct.approvalStatus === 'rejected' && (
                <div>
                  <label className="block text-xs text-[#9E3249] mb-1">Rejection Reason</label>
                  <input
                    type="text"
                    value={editingProduct.rejectionReason || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, rejectionReason: e.target.value })
                    }
                    placeholder="Explain what the seller should fix before resubmitting..."
                    className="w-full rounded-xl border border-[#F3CCD5] bg-white px-3 py-2 text-xs"
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6B6175] mb-1">Pack Size</label>
                  <input
                    type="text"
                    value={editingProduct.packSize}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, packSize: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6B6175] mb-1">
                  Primary Product Image URL (or upload file)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingProduct.imageUrl || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                    }
                    placeholder="https://... or upload"
                    className="flex-1 rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 rounded-xl border border-[#6D4C7D] px-3 py-2 text-xs font-medium text-[#6D4C7D] cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        readFileAsDataUrl(e.target.files?.[0], (url) =>
                          setEditingProduct((prev) => (prev ? { ...prev, imageUrl: url } : null))
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2 rounded-xl bg-[#F5F2F8] p-3.5 text-xs">
                <div className="font-semibold text-[#3E274B]">
                  Product Gallery Images ({editingProduct.galleryImages?.length || 0})
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editGalleryInput}
                    onChange={(e) => setEditGalleryInput(e.target.value)}
                    placeholder="Add gallery image URL..."
                    className="flex-1 rounded-lg border border-[#D8D0E0] bg-white px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!editGalleryInput.trim()) return;
                      setEditingProduct({
                        ...editingProduct,
                        galleryImages: [
                          ...(editingProduct.galleryImages || []),
                          editGalleryInput.trim(),
                        ],
                      });
                      setEditGalleryInput('');
                    }}
                    className="rounded-lg bg-[#6D4C7D] px-3 py-1.5 font-semibold text-white"
                  >
                    Add URL
                  </button>
                  <label className="rounded-lg border border-[#6D4C7D] bg-white px-2.5 py-1.5 font-medium text-[#6D4C7D] cursor-pointer">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        readFileAsDataUrl(e.target.files?.[0], (url) =>
                          setEditingProduct((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  galleryImages: [...(prev.galleryImages || []), url],
                                }
                              : null
                          )
                        )
                      }
                    />
                  </label>
                </div>
                {editingProduct.galleryImages && editingProduct.galleryImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {editingProduct.galleryImages.map((img, i) => (
                      <div
                        key={`${img.slice(0, 24)}-${i}`}
                        className="relative w-16 h-14 rounded-lg border border-[#D8D0E0] bg-white overflow-hidden"
                      >
                        <img src={img} alt="" className="h-full w-full object-contain" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              galleryImages: editingProduct.galleryImages?.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                          className="absolute top-0.5 right-0.5 rounded-full bg-black/70 text-white p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#6B6175] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-xl border border-[#D8D0E0] px-4 py-2 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#3D6B58] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2F5545]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </ModuleAtmosphere>
  );
};
