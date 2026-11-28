import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useHerora } from '../context/HeroraContext';
import { BANGLADESH_AREAS } from '../data/bangladeshData';
import type { DemoOrder } from '../types';

export const CartDrawer: React.FC = () => {
  const {
    language,
    cartOpen,
    setCartOpen,
    cart,
    products,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeDemoOrder,
    navigate,
  } = useHerora();

  const isBn = language === 'bn';

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('Dhanmondi, Dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<DemoOrder | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (!cartOpen) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.priceBdt * item.quantity,
    0
  );
  const isDhaka = deliveryArea.toLowerCase().includes('dhaka');
  const estimatedDeliveryFee =
    detailedItems.length === 0 ? 0 : subtotal >= 1000 ? 0 : isDhaka ? 60 : 100;
  const totalBdt = subtotal + estimatedDeliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setFormError(
        isBn
          ? 'অনুগ্রহ করে নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা লিখুন।'
          : 'Please enter your name, Bangladesh mobile number, and delivery address.'
      );
      return;
    }

    setSubmitting(true);
    const order: DemoOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryArea,
      deliveryAddress: deliveryAddress.trim(),
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        brand: entry.product.brand,
        quantity: entry.quantity,
        priceBdt: entry.product.priceBdt,
      })),
      subtotalBdt: subtotal,
      deliveryFeeBdt: estimatedDeliveryFee,
      totalBdt,
      status: 'demo-placed',
      note: note.trim() || undefined,
    };

    const result = await placeDemoOrder(order);
    setSubmitting(false);

    if (!result.ok) {
      setFormError(
        result.error ||
          (isBn
            ? 'অর্ডার সার্ভারে সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Unable to record order with the backend server. Please try again.')
      );
      return;
    }

    clearCart();
    setPlacedOrder(order);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FCFBF9] border-l border-[#E8E2EE] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8E2EE] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#6D4C7D]" />
            <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
              {isBn ? 'আপনার কেয়ার ব্যাগ ও চেকআউট' : 'Your Care Bag & Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlacedOrder(null);
              setCartOpen(false);
            }}
            aria-label="Close bag"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E8E2EE] text-[#4A4252] hover:bg-[#F5F2F8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {placedOrder ? (
            <div className="rounded-2xl bg-[#EFF5F1] border border-[#C6DFD0] p-5 space-y-3">
              <div className="flex items-center gap-2 text-[#2F5B48]">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="font-semibold text-base">
                  {isBn
                    ? 'ডেমো অর্ডার সংরক্ষিত হয়েছে (পেমেন্ট পেন্ডিং)'
                    : 'Demo Order Recorded (Payment Integration Pending)'}
                </h3>
              </div>
              <p className="text-xs text-[#3C4B44] leading-relaxed">
                {isBn
                  ? `অর্ডার রেফারেন্স #${placedOrder.id} ব্যাকএন্ডে সংরক্ষিত হয়েছে। অনলাইন পেমেন্ট গেটওয়ে এখনো যুক্ত হয়নি—এটি ডেমো অর্ডার।`
                  : `Order reference #${placedOrder.id} has been recorded by the backend store. Online payment gateway (bKash/Nagad/Card) is pending integration, so no payment was charged.`}
              </p>
              <div className="border-t border-[#C6DFD0] pt-3 text-xs space-y-1 text-[#1F1A24] tabular-nums">
                {placedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>৳{item.priceBdt * item.quantity}</span>
                  </div>
                ))}
                <div className="flex justify-between text-[#5A5063] pt-1">
                  <span>{isBn ? 'ডেলিভারি ফি (আনুমানিক)' : 'Delivery Estimate'}</span>
                  <span>
                    {placedOrder.deliveryFeeBdt === 0 ? 'Free' : `৳${placedOrder.deliveryFeeBdt ?? 0}`}
                  </span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t border-[#C6DFD0]">
                  <span>{isBn ? 'মোট (ডেমো)' : 'Total (Demo)'}</span>
                  <span>৳{placedOrder.totalBdt}</span>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPlacedOrder(null);
                    setCartOpen(false);
                    navigate('dashboard');
                  }}
                  className="flex-1 rounded-lg bg-[#3D6B58] px-3 py-2 text-xs font-medium text-white hover:bg-[#2F5545]"
                >
                  {isBn ? 'ড্যাশবোর্ডে দেখুন' : 'View in Dashboard'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacedOrder(null);
                    setCartOpen(false);
                  }}
                  className="rounded-lg border border-[#C6DFD0] bg-white px-3 py-2 text-xs font-medium text-[#2F5B48]"
                >
                  {isBn ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-sm text-[#6B6175]">
                {isBn
                  ? 'আপনার ব্যাগে এখনো কোনো পণ্য যোগ করা হয়নি।'
                  : 'Your care bag is currently empty.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('hercare');
                }}
                className="rounded-lg bg-[#6D4C7D] px-4 py-2 text-sm font-medium text-white hover:bg-[#5B3D6A]"
              >
                {isBn ? 'বাংলাদেশ মার্কেটপ্লেস দেখুন' : 'Browse HerCare Marketplace'}
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {detailedItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="rounded-xl bg-white border border-[#E8E2EE] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-[#6B6175]">
                        {product.brand} · {product.packSize}
                      </div>
                      <div className="text-sm font-semibold text-[#1F1A24] truncate">
                        {isBn ? product.nameBn : product.name}
                      </div>
                      <div className="text-xs font-medium text-[#6D4C7D] mt-1 tabular-nums">
                        ৳{product.priceBdt} × {quantity} = ৳{product.priceBdt * quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#E8E2EE] hover:bg-[#F5F2F8]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#E8E2EE] hover:bg-[#F5F2F8]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label="Remove item"
                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#9E3249] hover:bg-[#FDF2F4]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="rounded-xl bg-[#F5F2F8] p-4 space-y-2 text-sm tabular-nums">
                <div className="text-xs font-semibold text-[#3E274B]">
                  {isBn ? 'অর্ডার সারাংশ' : 'Order Summary'}
                </div>
                <div className="flex justify-between text-[#4A4252] text-xs">
                  <span>{isBn ? 'পণ্যের উপমোট' : 'Subtotal'}</span>
                  <span>৳{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#4A4252] text-xs">
                  <span>
                    {isBn ? 'আনুমানিক ডেলিভারি' : 'Estimated Delivery'} (
                    {subtotal >= 1000 ? 'Free over ৳1,000' : isDhaka ? 'Dhaka' : 'Outside Dhaka'})
                  </span>
                  <span>{estimatedDeliveryFee === 0 ? '৳0 (Free)' : `৳${estimatedDeliveryFee}`}</span>
                </div>
                <div className="flex justify-between font-bold text-[#1F1A24] pt-2 border-t border-[#E2D8EB]">
                  <span>{isBn ? 'সর্বমোট (BDT)' : 'Total Price (BDT)'}</span>
                  <span>৳{totalBdt}</span>
                </div>
                <div className="flex items-start gap-1.5 text-[11px] text-[#6B6175] pt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#6D4C7D]" />
                  <span>
                    {isBn
                      ? 'পেমেন্ট গেটওয়ে ইন্টিগ্রেশন পেন্ডিং — এটি ডেমো অর্ডার হিসেবে সংরক্ষিত হবে।'
                      : 'Payment integration pending / Demo Checkout: no payment is processed online.'}
                  </span>
                </div>
              </div>

              <form onSubmit={handleCheckout} className="space-y-3 border-t border-[#E8E2EE] pt-4">
                <h3 className="text-sm font-semibold text-[#1F1A24]">
                  {isBn ? 'ডেলিভারি ঠিকানা ও তথ্য' : 'Delivery Address & Checkout (Demo)'}
                </h3>
                {formError && (
                  <p className="rounded-lg bg-[#FDF2F4] border border-[#F3CCD5] px-3 py-2 text-xs text-[#9E3249]">
                    {formError}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-medium text-[#4A4252] mb-1">
                    {isBn ? 'আপনার নাম' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isBn ? 'যেমন: নুসরাত জাহান' : 'e.g. Nusrat Jahan'}
                    className="w-full rounded-lg border border-[#D8D0E0] bg-white px-3 py-2 text-sm focus:border-[#6D4C7D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A4252] mb-1">
                    {isBn ? 'মোবাইল নম্বর (বাংলাদেশ)' : 'Bangladesh Mobile Number'}
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+880 17XXXXXXXX"
                    className="w-full rounded-lg border border-[#D8D0E0] bg-white px-3 py-2 text-sm focus:border-[#6D4C7D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A4252] mb-1">
                    {isBn ? 'এলাকা নির্বাচন করুন' : 'Delivery Area'}
                  </label>
                  <select
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D0E0] bg-white px-3 py-2 text-sm focus:border-[#6D4C7D] focus:outline-none"
                  >
                    {BANGLADESH_AREAS.map((area) => (
                      <option key={area.id} value={`${area.name}, ${area.city}`}>
                        {area.name}, {area.city}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A4252] mb-1">
                    {isBn ? 'বাসা / রোড ঠিকানা' : 'Full Delivery Address'}
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder={isBn ? 'বাসা নং, রোড নং' : 'House, Road, Flat, Landmark'}
                    className="w-full rounded-lg border border-[#D8D0E0] bg-white px-3 py-2 text-sm focus:border-[#6D4C7D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A4252] mb-1">
                    {isBn ? 'বিকল্প নোট (ঐচ্ছিক)' : 'Delivery Note (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={isBn ? 'গোপনীয় প্যাকেজিং অনুরোধ ইত্যাদি' : 'Discreet packaging preference, timing'}
                    className="w-full rounded-lg border border-[#D8D0E0] bg-white px-3 py-2 text-sm focus:border-[#6D4C7D] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#6D4C7D] py-3 text-sm font-semibold text-white hover:bg-[#5B3D6A] disabled:opacity-60 transition-colors"
                >
                  {submitting
                    ? isBn
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Submitting Order...'
                    : isBn
                    ? `ডেমো অর্ডার জমা দিন (৳${totalBdt})`
                    : `Submit Demo Order · Pending Payment (৳${totalBdt})`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
