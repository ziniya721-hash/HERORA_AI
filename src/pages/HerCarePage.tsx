import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BadgeCheck,
  Check,
  ImagePlus,
  MessageSquare,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Store,
  X,
} from 'lucide-react';
import { CategoryVisual } from '../components/CategoryVisual';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { ProductImage } from '../components/ProductImage';
import { useHerora } from '../context/HeroraContext';
import { SIMPLIFIED_HERCARE_CATEGORIES } from '../data/bangladeshData';
import type { HygieneProduct } from '../types';

export const HerCarePage: React.FC = () => {
  const {
    language,
    products,
    brands,
    selectedProductId,
    setSelectedProductId,
    addToCart,
    setCartOpen,
    compareIds,
    toggleCompare,
    updateProductImage,
    addProductReview,
    submitInquiry,
    isAdmin,
    navigate,
  } = useHerora();

  const isBn = language === 'bn';

  const [query, setQuery] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);

  // Product Detail View states
  const [detailQty, setDetailQty] = useState(1);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Seller Inquiry Modal
  const [sellerModalProduct, setSellerModalProduct] = useState<HygieneProduct | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  const activeGroup = useMemo(
    () => SIMPLIFIED_HERCARE_CATEGORIES.find((g) => g.id === selectedGroupId) || null,
    [selectedGroupId]
  );

  const isFiltering = Boolean(query.trim() || selectedGroupId !== 'all' || brandFilter !== 'all');

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (activeGroup && !activeGroup.matchCategories.includes(p.category)) {
        return false;
      }
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${p.name} ${p.nameBn} ${p.brand} ${p.manufacturer} ${p.variant} ${p.sellerName} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceBdt - b.priceBdt);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceBdt - a.priceBdt);
    return list;
  }, [products, activeGroup, brandFilter, query, sortBy]);

  // Curated Sections for uncluttered browsing
  const featuredProducts = useMemo(
    () =>
      products
        .filter((p) =>
          [
            'senora-confidence-wings-8',
            'joya-all-night-8',
            'freedom-heavy-cotton-8',
            'whisper-ultra-clean-xl-15',
            'kotex-overnight-wings-8',
            'joya-regular-wings-8',
          ].includes(p.id)
        )
        .slice(0, 6),
    [products]
  );

  const popularEssentials = useMemo(
    () =>
      products
        .filter((p) =>
          [
            'freedom-panty-10',
            'kotex-daily-liners-20',
            'sirona-menstrual-cup-m',
            'sirona-disposal-bags-50',
            'senora-maternity-postpartum-8',
            'senopad-reusable-bundle-4',
          ].includes(p.id)
        )
        .slice(0, 6),
    [products]
  );

  const sellerProducts = useMemo(
    () => products.filter((p) => p.listingSource === 'seller-listed'),
    [products]
  );

  const activeProduct = products.find((p) => p.id === selectedProductId) || null;
  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  const openProductDetail = (id: string) => {
    setDetailQty(1);
    setActiveGalleryIndex(0);
    setSelectedProductId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (productId: string, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        await updateProductImage(productId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerModalProduct || !senderName.trim() || !inquiryMessage.trim()) return;
    await submitInquiry({
      id: `INQ-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      targetName: sellerModalProduct.sellerName,
      productName: sellerModalProduct.name,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim() || 'Not provided',
      message: inquiryMessage.trim(),
      type: 'seller-inquiry',
    });
    setInquirySent(true);
    setSenderName('');
    setSenderPhone('');
    setInquiryMessage('');
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct || !reviewName.trim() || !reviewComment.trim()) return;
    await addProductReview(activeProduct.id, {
      id: `REV-${Date.now().toString().slice(-6)}`,
      authorName: reviewName.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setReviewName('');
    setReviewComment('');
    setReviewRating(5);
  };

  // Simplified Uniform Product Card Renderer
  const renderProductCard = (product: HygieneProduct) => {
    const isCompared = compareIds.includes(product.id);
    return (
      <article
        key={product.id}
        className="flex flex-col justify-between rounded-3xl glass-card card-3d-hover overflow-hidden"
      >
        <div>
          <div
            onClick={() => openProductDetail(product.id)}
            className="border-b border-[#EFEAF4] cursor-pointer"
          >
            <ProductImage
              src={product.imageUrl}
              alt={isBn ? product.nameBn : product.name}
              brand={product.brand}
              packSize={product.packSize}
              isDemo={product.isDemo}
              isBn={isBn}
            />
          </div>

          <div className="p-5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B6175]">
              <span className="font-semibold text-[#6D4C7D]">{product.brand}</span>
              <span className="tabular-nums font-bold text-base text-[#3E274B]">
                ৳{product.priceBdt}
              </span>
            </div>

            <h3
              onClick={() => openProductDetail(product.id)}
              className="text-base font-semibold text-[#1F1A24] cursor-pointer hover:text-[#6D4C7D] leading-snug line-clamp-2"
            >
              {isBn ? product.nameBn : product.name}
            </h3>

            <p className="text-xs text-[#5A5063] leading-relaxed line-clamp-2">
              {isBn ? product.descriptionBn : product.description}
            </p>
          </div>
        </div>

        <div className="px-5 pb-5 pt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={() => openProductDetail(product.id)}
            className="flex-1 rounded-xl bg-[#6D4C7D] py-2.5 text-xs font-semibold text-white hover:bg-[#5B3D6A] transition-colors"
          >
            {isBn ? 'বিস্তারিত দেখুন' : 'View Details'}
          </button>
          <button
            type="button"
            disabled={product.stockStatus === 'out-of-stock'}
            onClick={() => {
              addToCart(product.id, 1);
              setCartOpen(true);
            }}
            aria-label={`Add ${product.name} to cart`}
            className="rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-xs font-semibold text-[#3E274B] hover:border-[#6D4C7D] disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label="Compare product"
            className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
              isCompared
                ? 'bg-[#EFF5F1] border-[#3D6B58] text-[#2F5B48]'
                : 'border-[#E8E2EE] bg-white text-[#4A4252] hover:bg-[#F5F2F8]'
            }`}
          >
            {isCompared ? <Check className="h-4 w-4" /> : <ArrowLeftRight className="h-4 w-4" />}
          </button>
        </div>
      </article>
    );
  };

  // Dedicated Product Details Page View
  if (activeProduct) {
    const galleryUrls = Array.from(
      new Set([
        ...(activeProduct.imageUrl ? [activeProduct.imageUrl] : []),
        ...(activeProduct.galleryImages ?? []).filter(Boolean),
      ])
    );
    const displayedImage = galleryUrls[activeGalleryIndex] || activeProduct.imageUrl;
    const relatedProducts = products
      .filter(
        (p) =>
          p.id !== activeProduct.id &&
          (p.category === activeProduct.category || p.brand === activeProduct.brand)
      )
      .slice(0, 3);
    const reviews = activeProduct.reviews ?? [];
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : null;

    return (
      <ModuleAtmosphere variant="studio">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12 pb-24">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E2EE] pb-4">
            <button
              type="button"
              onClick={() => setSelectedProductId(null)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D4C7D] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isBn ? 'মার্কেটপ্লেসে ফিরে যান' : 'Back to HerCare Marketplace'}</span>
            </button>
            <div className="text-xs text-[#6B6175]">
              {activeProduct.brand} / {activeProduct.packSize}
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Gallery Column */}
            <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
              <div className="rounded-3xl glass-card overflow-hidden p-4">
                <ProductImage
                  src={displayedImage}
                  alt={activeProduct.name}
                  brand={activeProduct.brand}
                  packSize={activeProduct.packSize}
                  isDemo={activeProduct.isDemo}
                  isBn={isBn}
                  className="rounded-2xl"
                />
              </div>

              {galleryUrls.length > 1 && (
                <div className="flex flex-wrap gap-3">
                  {galleryUrls.map((url, idx) => (
                    <button
                      key={`${url.slice(0, 24)}-${idx}`}
                      type="button"
                      onClick={() => setActiveGalleryIndex(idx)}
                      className={`h-20 w-24 rounded-xl border bg-white p-1.5 overflow-hidden transition-colors ${
                        activeGalleryIndex === idx
                          ? 'border-[#6D4C7D] ring-2 ring-[#6D4C7D]/20'
                          : 'border-[#E8E2EE]'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`${activeProduct.name} view ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}

              {(isAdmin || activeProduct.listingSource === 'seller-listed') && (
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#6D4C7D] bg-white/90 px-4 py-2.5 text-xs font-medium text-[#6D4C7D] cursor-pointer hover:bg-[#F5F2F8]">
                  <ImagePlus className="h-4 w-4" />
                  <span>
                    {isBn
                      ? 'আসল পণ্যের ছবি আপলোড করুন'
                      : 'Upload Authentic Product Photo (Seller / Admin)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(activeProduct.id, e.target.files?.[0])}
                  />
                </label>
              )}
            </div>

            {/* Purchase & Specifications Column */}
            <div className="lg:col-span-6 rounded-3xl glass-card p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6175]">
                  <span className="font-semibold text-[#6D4C7D]">{activeProduct.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProduct.manufacturer}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProduct.packSize}</span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A24]">
                  {isBn ? activeProduct.nameBn : activeProduct.name}
                </h1>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                  <div className="flex items-center gap-1 text-[#5A5063]">
                    <Star className="h-3.5 w-3.5 text-[#B84A62]" />
                    <span>
                      {avgRating
                        ? `${avgRating} (${reviews.length} review${reviews.length > 1 ? 's' : ''})`
                        : isBn
                        ? 'এখনো কোনো রিভিউ নেই'
                        : 'No reviews yet'}
                    </span>
                  </div>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      activeProduct.stockStatus === 'out-of-stock'
                        ? 'text-[#9E3249]'
                        : activeProduct.stockStatus === 'low-stock'
                        ? 'text-[#8C5B19]'
                        : 'text-[#2F5B48]'
                    }`}
                  >
                    {activeProduct.stockStatus === 'in-stock'
                      ? isBn
                        ? 'স্টকে আছে'
                        : 'Available'
                      : activeProduct.stockStatus === 'low-stock'
                      ? isBn
                        ? 'সীমিত স্টক'
                        : 'Low Stock'
                      : isBn
                      ? 'স্টক শেষ'
                      : 'Out of Stock'}
                    {typeof activeProduct.stockCount === 'number'
                      ? ` (${activeProduct.stockCount} available)`
                      : ''}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline gap-3 border-y border-[#EFEAF4] py-4 tabular-nums">
                <span className="font-display text-3xl font-bold text-[#3E274B]">
                  ৳{activeProduct.priceBdt}
                </span>
                <span className="text-xs text-[#6B6175]">
                  BDT · {activeProduct.packSize} ({activeProduct.variant})
                </span>
              </div>

              <p className="text-sm text-[#4A4252] leading-relaxed">
                {isBn ? activeProduct.descriptionBn : activeProduct.description}
              </p>

              {/* Seller Information */}
              <div className="rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-[11px] text-[#6B6175]">
                    {isBn ? 'বিক্রেতা তথ্য' : 'Seller Information'}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1F1A24]">
                    <Store className="h-4 w-4 text-[#6D4C7D]" />
                    <span>{activeProduct.sellerName}</span>
                    {activeProduct.verifiedSeller && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2F5B48] ml-1">
                        <BadgeCheck className="h-4 w-4" />
                        <span>{isBn ? 'যাচাইকৃত বিক্রেতা' : 'Verified Seller'}</span>
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInquirySent(false);
                    setSellerModalProduct(activeProduct);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#D8D0E0] px-3.5 py-2 text-xs font-medium text-[#3E274B] hover:border-[#6D4C7D]"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{isBn ? 'বিক্রেতাকে জিজ্ঞাসা' : 'Contact Seller'}</span>
                </button>
              </div>

              {/* Specifications */}
              <div className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#6B6175]">
                  {isBn ? 'পণ্যের বিবরণ ও বৈশিষ্ট্য' : 'Key Features & Specifications'}
                </h2>
                <div className="rounded-2xl border border-[#E8E2EE] bg-white/70 divide-y divide-[#EFEAF4] text-xs">
                  <div className="flex justify-between p-3">
                    <span className="text-[#6B6175]">Pack Size</span>
                    <span className="font-medium text-[#1F1A24]">{activeProduct.packSize}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-[#6B6175]">Flow Level</span>
                    <span className="font-medium text-[#1F1A24]">{activeProduct.flowLevel}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-[#6B6175]">Material</span>
                    <span className="font-medium text-[#1F1A24]">{activeProduct.specs.absorbentType}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-[#6B6175]">Fit / Wings</span>
                    <span className="font-medium text-[#1F1A24]">{activeProduct.specs.wings}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-[#6B6175]">Care Note</span>
                    <span className="font-medium text-[#1F1A24]">{activeProduct.specs.skinNote}</span>
                  </div>
                </div>
              </div>

              {/* Quantity + Add to Cart + Buy Now */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-medium text-[#4A4252]">
                    {isBn ? 'পরিমাণ:' : 'Quantity:'}
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-[#D8D0E0] bg-white">
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="h-10 w-10 inline-flex items-center justify-center hover:bg-[#F5F2F8] rounded-l-xl"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold tabular-nums">
                      {detailQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="h-10 w-10 inline-flex items-center justify-center hover:bg-[#F5F2F8] rounded-r-xl"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={activeProduct.stockStatus === 'out-of-stock'}
                    onClick={() => addToCart(activeProduct.id, detailQty)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#6D4C7D] bg-white py-3 text-sm font-semibold text-[#6D4C7D] hover:bg-[#F5F2F8] disabled:opacity-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>{isBn ? 'ব্যাগে যোগ করুন' : 'Add to Cart'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeProduct.stockStatus === 'out-of-stock'}
                    onClick={() => {
                      addToCart(activeProduct.id, detailQty);
                      setCartOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D4C7D] py-3 text-sm font-semibold text-white hover:bg-[#5B3D6A] disabled:opacity-50"
                  >
                    <span>{isBn ? 'এখনই কিনুন' : 'Buy Now'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <section className="rounded-3xl glass-card p-6 sm:p-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                {isBn ? 'ব্যবহারকারীদের মতামত' : 'Customer Reviews'}
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-[#6B6175]">
                  {isBn
                    ? 'এই পণ্যের জন্য এখনো কোনো রিভিউ জমা হয়নি।'
                    : 'No reviews submitted yet for this product.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="rounded-2xl bg-[#FAF8FC] border border-[#EFEAF4] p-4 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#1F1A24]">{rev.authorName}</span>
                        <span className="text-[#6B6175] tabular-nums">
                          {rev.rating}/5 · {rev.createdAt}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A4252]">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddReview} className="lg:col-span-5 space-y-3 rounded-2xl bg-[#F5F2F8] p-5">
              <h3 className="text-sm font-semibold text-[#1F1A24]">
                {isBn ? 'আপনার অভিজ্ঞতা লিখুন' : 'Share Your Experience'}
              </h3>
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder={isBn ? 'আপনার নাম' : 'Your Name'}
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
              >
                <option value={5}>5 — Very comfortable</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Average</option>
                <option value={2}>2 — Fair</option>
                <option value={1}>1 — Needs improvement</option>
              </select>
              <textarea
                required
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={isBn ? 'আপনার মতামত...' : 'Share comfort, absorbency, or packaging notes...'}
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#3D6B58] py-2.5 text-xs font-semibold text-white hover:bg-[#2F5545]"
              >
                {isBn ? 'রিভিউ জমা দিন' : 'Submit Review'}
              </button>
            </form>
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
                {isBn ? 'সম্পর্কিত পণ্যসমূহ' : 'You May Also Like'}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {relatedProducts.map(renderProductCard)}
              </div>
            </section>
          )}

          {/* Contact Seller Modal */}
          {sellerModalProduct && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="w-full max-w-md rounded-3xl bg-[#FCFBF9] border border-[#E8E2EE] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
                    {isBn ? 'বিক্রেতাকে বার্তা পাঠান' : 'Contact Seller'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSellerModalProduct(null)}
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E8E2EE]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-xs text-[#6B6175]">
                  {sellerModalProduct.sellerName} · {sellerModalProduct.name}
                </div>
                {inquirySent ? (
                  <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-4 text-xs text-[#2F5B48]">
                    {isBn
                      ? 'আপনার বার্তা HerBusiness সেলার ইনবক্সে সংরক্ষিত হয়েছে।'
                      : 'Your message has been delivered to the seller inbox inside HerBusiness.'}
                  </div>
                ) : (
                  <form onSubmit={handleSendInquiry} className="space-y-3">
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={isBn ? 'আপনার নাম' : 'Your Name'}
                      className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder={isBn ? 'ফোন নম্বর' : 'Phone Number (+880 17XXXXXXXX)'}
                      className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      required
                      rows={3}
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder={isBn ? 'স্টক বা ডেলিভারি সম্পর্কে জিজ্ঞাসা করুন...' : 'Ask about pack size, availability, or delivery...'}
                      className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#6D4C7D] py-2.5 text-sm font-semibold text-white hover:bg-[#5B3D6A]"
                    >
                      {isBn ? 'বার্তা পাঠান' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </ModuleAtmosphere>
    );
  }

  return (
    <ModuleAtmosphere variant="studio">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12 pb-24">
        {/* 1. Clean Storefront Heading */}
        <section className="rounded-3xl glass-lavender p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-semibold text-[#6D4C7D]">
              {isBn ? 'হারকেয়ার মার্কেটপ্লেস · বাংলাদেশ' : 'HerCare Marketplace · 3D Product Discovery Studio'}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A24] leading-[1.15] [text-wrap:balance]">
              {isBn ? 'আপনার প্রয়োজনীয় পণ্য খুঁজুন, নিশ্চিন্ত থাকুন।' : 'Find What You Need, Feel Confident.'}
            </h1>
            <p className="text-sm sm:text-base text-[#4A4252] leading-relaxed">
              {isBn
                ? 'বাংলাদেশের বিশ্বস্ত স্যানিটারি প্যাড, প্যান্টিলাইনার, পরিবেশবান্ধব ও নারী-নেতৃত্বাধীন উদ্যোগের পণ্য সহজেই আবিষ্কার করুন।'
                : 'Discover trusted brands, explore sustainable period care, and shop directly from women-led businesses.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setShowCompareDrawer(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2F5B48]"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>
                  {isBn ? `তুলনা (${compareIds.length}/৩)` : `Compare (${compareIds.length}/3)`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('herbusiness')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3D6B58] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#2F5545]"
            >
              <Store className="h-4 w-4" />
              <span>{isBn ? 'সেলার হিসেবে বিক্রি করুন' : 'Sell on HerCare'}</span>
            </button>
          </div>
        </section>

        {/* 2. Simple Search Bar & Compact Filters */}
        <section className="rounded-2xl glass-card p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12 items-center">
            <div className="md:col-span-6 relative">
              <Search className="h-4 w-4 text-[#83788E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'পণ্য বা ব্র্যান্ড খুঁজুন (Senora, Joya, Freedom, Kotex, Whisper...)'
                    : 'Search pads, cups, brands (Senora, Joya, Freedom, Kotex, Whisper...)'
                }
                className="w-full rounded-xl border border-[#D8D0E0] bg-white pl-10 pr-3 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                aria-label="Filter by brand"
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              >
                <option value="all">{isBn ? 'সব ব্র্যান্ড' : 'All Brands'}</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort products"
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              >
                <option value="featured">{isBn ? 'জনপ্রিয় আগে' : 'Sort: Featured'}</option>
                <option value="price-asc">{isBn ? 'দাম: কম থেকে বেশি' : 'Price: Low to High'}</option>
                <option value="price-desc">{isBn ? 'দাম: বেশি থেকে কম' : 'Price: High to Low'}</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3. Clear Visual Category Cards (6 Simplified Groups) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
              {isBn ? 'ক্যাটাগরি অনুযায়ী খুঁজুন' : 'Browse by Category'}
            </h2>
            {isFiltering && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedGroupId('all');
                  setBrandFilter('all');
                }}
                className="text-xs font-semibold text-[#6D4C7D] hover:underline"
              >
                {isBn ? 'সব ফিল্টার মুছুন' : 'Reset Filters'}
              </button>
            )}
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {SIMPLIFIED_HERCARE_CATEGORIES.map((group) => {
              const count = products.filter((p) => group.matchCategories.includes(p.category)).length;
              const active = selectedGroupId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupId(active ? 'all' : group.id)}
                  className={`text-left rounded-2xl p-4 flex items-center gap-4 transition-all card-3d-hover ${
                    active
                      ? 'bg-[#F3EAF9] border-2 border-[#6D4C7D] shadow-md'
                      : 'glass-card hover:border-[#CBBAD8]'
                  }`}
                >
                  <CategoryVisual
                    categoryId={group.visualCategoryId}
                    label={isBn ? group.labelBn : group.labelEn}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1F1A24]">
                      {isBn ? group.labelBn : group.labelEn}
                    </div>
                    <div className="text-xs text-[#5A5063] mt-0.5 line-clamp-1">
                      {isBn ? group.descBn : group.descEn}
                    </div>
                    <div className="text-[11px] font-medium text-[#6D4C7D] mt-1 tabular-nums">
                      {count} {isBn ? 'টি পণ্য' : `item${count === 1 ? '' : 's'}`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filtered Results View OR Curated 3-Section Storefront */}
        {isFiltering ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
                {activeGroup
                  ? isBn
                    ? activeGroup.labelBn
                    : activeGroup.labelEn
                  : isBn
                  ? 'অনুসন্ধানের ফলাফল'
                  : 'Matching Hygiene Products'}
              </h2>
              <span className="text-xs text-[#6B6175] tabular-nums">
                {filteredProducts.length} {isBn ? 'টি পণ্য' : 'product(s)'}
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl glass-card p-10 text-center space-y-3">
                <p className="text-sm text-[#5A5063]">
                  {isBn
                    ? 'আপনার অনুসন্ধানের সাথে কোনো পণ্য মেলেনি।'
                    : 'No products match your search or selected category.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedGroupId('all');
                    setBrandFilter('all');
                  }}
                  className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2 text-xs font-medium text-[#3E274B]"
                >
                  {isBn ? 'সব পণ্য দেখুন' : 'Show All Products'}
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map(renderProductCard)}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* 4. Featured Products */}
            <section className="space-y-4">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
                    {isBn ? 'জনপ্রিয় ও বাছাইকৃত পণ্য' : 'Featured Sanitary Pads & Everyday Protection'}
                  </h2>
                  <p className="text-xs text-[#6B6175] mt-0.5">
                    {isBn
                      ? 'সেনোরা, জয়া, ফ্রিডম, হুইস্পার এবং কোটেক্সের আসল প্যাকেজিং ও মূল্য।'
                      : 'Verified Bangladesh market packs from Senora, Joya, Freedom, Whisper, and Kotex.'}
                  </p>
                </div>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredProducts.map(renderProductCard)}
              </div>
            </section>

            {/* 5. Popular Hygiene Essentials */}
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
                  {isBn ? 'প্রয়োজনীয় হাইজিন সামগ্রী' : 'Popular Hygiene Essentials'}
                </h2>
                <p className="text-xs text-[#6B6175] mt-0.5">
                  {isBn
                    ? 'প্যান্টিলাইনার, মেনস্ট্রুয়াল কাপ, রিইউজেবল প্যাড, ম্যাটারনিটি ও ডিসপোজাল ব্যাগ।'
                    : 'Liners, menstrual cups, washable cloth pads, postpartum care, and discreet disposal bags.'}
                </p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {popularEssentials.map(renderProductCard)}
              </div>
            </section>

            {/* 6. Products from HERORA Sellers */}
            <section className="rounded-3xl glass-lavender p-6 sm:p-8 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#2F5B48]">
                    {isBn ? 'নারী উদ্যোক্তাদের স্টোর' : 'Shop Local, Support Her'}
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#1F1A24] mt-0.5">
                    {isBn ? 'HERORA সেলারদের অনুমোদিত পণ্য' : 'Products from HERORA Sellers'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A4252] mt-1 max-w-2xl">
                    {isBn
                      ? 'HerBusiness থেকে নারী উদ্যোক্তারা পণ্য জমা দেন এবং অ্যাডমিন যাচাইয়ের পর সেগুলো সরাসরি এখানে প্রকাশিত হয়।'
                      : 'Approved hygiene and wellness products created by women-led businesses on HerBusiness.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('herbusiness')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3D6B58] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#2F5545] whitespace-nowrap"
                >
                  <Store className="h-4 w-4" />
                  <span>{isBn ? 'HerBusiness-এ যোগ দিন' : 'Open HerBusiness Launchpad'}</span>
                </button>
              </div>

              {sellerProducts.length === 0 ? (
                <div className="rounded-2xl bg-white/85 border border-[#E6DCEF] p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-[#1F1A24]">
                    {isBn
                      ? 'এখনো কোনো সেলার-তালিকাভুক্ত পণ্য অনুমোদিত হয়নি।'
                      : 'No seller-listed products published yet.'}
                  </p>
                  <p className="text-xs text-[#5A5063]">
                    {isBn
                      ? 'HerBusiness থেকে নতুন ব্যবসা নিবন্ধন করে পণ্য জমা দিন এবং অ্যাডমিন অনুমোদনের পর এখানে দেখুন।'
                      : 'Register a women-led storefront in HerBusiness, submit a product for review, and publish it straight to this shelf.'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {sellerProducts.map(renderProductCard)}
                </div>
              )}
            </section>
          </>
        )}

        {/* Side-by-Side Comparison Modal */}
        {showCompareDrawer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <div className="w-full max-w-4xl rounded-3xl bg-[#FCFBF9] border border-[#E8E2EE] shadow-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E8E2EE] pb-4">
                <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                  {isBn ? 'পণ্য তুলনা (সর্বোচ্চ ৩টি)' : 'Side-by-Side Product Comparison'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCompareDrawer(false)}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E8E2EE]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {compareProducts.length === 0 ? (
                <p className="text-sm text-[#6B6175]">
                  {isBn ? 'তুলনা করার জন্য পণ্য নির্বাচন করুন।' : 'Select compare on up to 3 products.'}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#E8E2EE]">
                        <th className="py-3 pr-4 font-medium text-[#6B6175]">Feature</th>
                        {compareProducts.map((p) => (
                          <th key={p.id} className="py-3 px-3 font-semibold text-[#1F1A24]">
                            {p.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAF4] tabular-nums">
                      <tr>
                        <td className="py-2.5 pr-4 text-[#6B6175]">Brand</td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="py-2.5 px-3">{p.brand}</td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-4 text-[#6B6175]">Price (BDT)</td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="py-2.5 px-3 font-semibold text-[#3E274B]">৳{p.priceBdt}</td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-4 text-[#6B6175]">Pack Size</td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="py-2.5 px-3">{p.packSize}</td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-4 text-[#6B6175]">Flow Level</td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="py-2.5 px-3">{p.flowLevel}</td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-4 text-[#6B6175]">Material</td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="py-2.5 px-3">{p.specs.absorbentType}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ModuleAtmosphere>
  );
};
