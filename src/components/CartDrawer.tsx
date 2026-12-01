import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderReceipt } from '../types/pharmacy';
import { EmptyIllustration, ShimmerImage } from './MotionPrimitives';

export const CartDrawer: React.FC = () => {
  const {
    lang,
    t,
    isCartOpen,
    setIsCartOpen,
    cart,
    cartCount,
    cartSubtotal,
    promoCode,
    setPromoCode,
    discountAmount,
    cartTotal,
    freeShippingThreshold,
    deliveryFee,
    updateCartQty,
    removeFromCart,
    navigateCategory,
    placeOrder,
    user,
    showToast,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState(user.name || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [lastReceipt, setLastReceipt] = useState<OrderReceipt | null>(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  const shippingFee = cartSubtotal >= freeShippingThreshold || cartSubtotal === 0 ? 0 : deliveryFee;
  const finalTotal = cartTotal + shippingFee;
  const remainingForFree = Math.max(0, freeShippingThreshold - cartSubtotal);
  const freeProgress = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  const handleClose = () => {
    setIsCartOpen(false);
    window.setTimeout(() => {
      if (step === 'confirmed') setStep('cart');
    }, 300);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderSubmitting || !customerName.trim() || !phone.trim() || !address.trim()) return;
    setOrderError('');
    setOrderSubmitting(true);
    const receipt: OrderReceipt = {
      orderNumber: `DF-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      total: finalTotal,
      subtotal: cartSubtotal,
      discount: discountAmount,
      deliveryFee: shippingFee,
      paymentMethod,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      itemsCount: cartCount,
      status: 'new',
      items: cart.map((item) => ({
        id: item.product.id,
        name: lang === 'ar' ? item.product.name.ar : item.product.name.en,
        image: item.product.image,
        quantity: item.quantity,
        price: item.product.price,
      })),
    };
    try {
      await placeOrder(receipt);
      setLastReceipt(receipt);
      setStep('confirmed');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'تعذر حفظ الطلب في قاعدة البيانات.';
      setOrderError(message);
      showToast(message);
    } finally {
      setOrderSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#1F473D]/40 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EEF4F1] px-6 py-4">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF4F1] text-[#1F473D]"
                  >
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                )}
                <h2 className="text-lg font-extrabold text-[#1F473D]">
                  {step === 'cart' &&
                    (lang === 'ar' ? `سلة التسوق (${cartCount})` : `Your Bag (${cartCount})`)}
                  {step === 'checkout' &&
                    (lang === 'ar' ? 'إتمام الطلب السريع' : 'Express Checkout')}
                  {step === 'confirmed' &&
                    (lang === 'ar' ? 'تم تأكيد طلبك' : 'Order Confirmed')}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF4F1] text-[#1F473D] hover:bg-[#DDE9E3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'confirmed' && lastReceipt ? (
                <div className="py-6 text-center">
                  <EmptyIllustration type="success" />
                  <h3 className="mt-5 text-2xl font-extrabold text-[#1F473D]">
                    {lang === 'ar'
                      ? 'شكراً لك! طلبك في الطريق'
                      : 'Order Confirmed — Preparing Dispatch'}
                  </h3>
                  <p className="mt-2 text-sm text-[#6B7C76]">
                    {lang === 'ar'
                      ? 'يقوم الصيدلي الآن بتجهيز طلبك في عبوة مبردة.'
                      : 'Our licensed pharmacist is packing your items in temperature-controlled packaging.'}
                  </p>

                  <div className="mt-6 space-y-3 rounded-[22px] bg-[#EEF4F1] p-5 text-start text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#6B7C76]">
                        {lang === 'ar' ? 'رقم الطلب' : 'Order Reference'}
                      </span>
                      <span className="font-extrabold text-[#1F473D] tabular-nums">
                        #{lastReceipt.orderNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7C76]">
                        {lang === 'ar' ? 'طريقة الدفع' : 'Payment'}
                      </span>
                      <span className="font-bold text-[#1F473D]">
                        {lastReceipt.paymentMethod === 'cod'
                          ? lang === 'ar'
                            ? 'الدفع عند الاستلام'
                            : 'Cash on Delivery'
                          : lang === 'ar'
                            ? 'بطاقة بنكية'
                            : 'Credit / Debit Card'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7C76]">
                        {lang === 'ar' ? 'الإجمالي' : 'Total Paid'}
                      </span>
                      <span className="font-extrabold text-[#1F473D] tabular-nums">
                        {lastReceipt.total} {lang === 'ar' ? 'ج.م' : 'EGP'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 w-full rounded-2xl bg-[#1F473D] py-3.5 text-sm font-bold text-white"
                  >
                    {lang === 'ar' ? 'مواصلة التسوق' : 'Continue Shopping'}
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-12 text-center">
                  <EmptyIllustration type="cart" />
                  <h3 className="mt-5 text-lg font-extrabold text-[#1F473D]">
                    {lang === 'ar' ? 'سلتك فارغة حالياً' : 'Your pharmacy bag is empty'}
                  </h3>
                  <p className="mt-2 text-sm text-[#6B7C76]">
                    {lang === 'ar'
                      ? 'اكتشف منتجات العناية بالبشرة والفيتامينات بتوصيل خلال ساعتين.'
                      : 'Explore dermatologist skincare, supplements, and daily wellness with 2-hour delivery.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      navigateCategory('skin-care');
                    }}
                    className="mt-6 rounded-2xl bg-[#1F473D] px-6 py-3.5 text-sm font-bold text-white"
                  >
                    {lang === 'ar' ? 'تسوق العناية بالبشرة' : 'Explore Skin Care'}
                  </button>
                </div>
              ) : step === 'cart' ? (
                <div className="space-y-5">
                  {/* Free Shipping Progress */}
                  <div className="rounded-2xl bg-[#EEF4F1] p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1F473D]">
                      <Truck className="h-4 w-4 text-[#527A6B]" />
                      <span>
                        {remainingForFree === 0
                          ? lang === 'ar'
                            ? 'مبروك! حصلت على شحن مجاني سريع'
                            : 'Unlocked Free 2-Hour Express Delivery!'
                          : lang === 'ar'
                            ? `أضف منتجات بقيمة ${remainingForFree} ج.م للشحن المجاني`
                            : `Add ${remainingForFree} EGP more for free delivery`}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${freeProgress}%` }}
                        className="h-full rounded-full bg-[#527A6B]"
                      />
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="divide-y divide-[#EEF4F1]">
                    {cart.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedVariant}`}
                        className="flex gap-3.5 py-4"
                      >
                        <ShimmerImage
                          src={item.product.image}
                          alt={t(item.product.name)}
                          containerClassName="h-20 w-20 shrink-0 rounded-2xl"
                          className="h-full w-full object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-semibold text-[#6B7C76]">
                                {item.product.brand} · {item.selectedVariant}
                              </p>
                              <h4 className="line-clamp-2 text-sm font-bold text-[#1F473D]">
                                {t(item.product.name)}
                              </h4>
                            </div>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() =>
                                removeFromCart(item.product.id, item.selectedVariant)
                              }
                              className="text-[#6B7C76] hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center rounded-xl border border-[#527A6B]/15 bg-[#EEF4F1]/60">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQty(item.product.id, item.selectedVariant, -1)
                                }
                                className="flex h-7 w-7 items-center justify-center text-[#1F473D]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-extrabold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQty(item.product.id, item.selectedVariant, 1)
                                }
                                className="flex h-7 w-7 items-center justify-center text-[#1F473D]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-extrabold text-[#1F473D] tabular-nums">
                              {item.product.price * item.quantity}{' '}
                              {lang === 'ar' ? 'ج.م' : 'EGP'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code */}
                  <div className="rounded-2xl border border-[#527A6B]/15 p-3">
                    <label className="text-[11px] font-bold text-[#6B7C76]">
                      {lang === 'ar'
                        ? 'كود الخصم (جرب NABAT15)'
                        : 'Promo Code (Try NABAT15 for 15% off)'}
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="NABAT15"
                        className="min-w-0 flex-1 rounded-xl bg-[#EEF4F1] px-3 py-2 text-xs font-bold uppercase text-[#1F473D] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          showToast(
                            promoCode.trim().toUpperCase() === 'NABAT15'
                              ? lang === 'ar'
                                ? 'تم تفعيل خصم ١٥٪ بنجاح'
                                : '15% NABAT15 discount applied!'
                              : lang === 'ar'
                                ? 'استخدم كود NABAT15 للحصول على خصم ١٥٪'
                                : 'Try code NABAT15 for 15% off'
                          )
                        }
                        className="rounded-xl bg-[#1F473D] px-4 py-2 text-xs font-bold text-white"
                      >
                        {lang === 'ar' ? 'تطبيق' : 'Apply'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Checkout Form */
                <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
                  {orderError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">{orderError}</p>}
                  <div>
                    <label className="block text-xs font-bold text-[#1F473D]">
                      {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                    </label>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#527A6B]/20 bg-[#EEF4F1]/50 px-4 py-3 text-sm text-[#1F473D] focus:border-[#1F473D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1F473D]">
                      {lang === 'ar' ? 'رقم الموبايل' : 'Mobile Number'}
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#527A6B]/20 bg-[#EEF4F1]/50 px-4 py-3 text-sm text-[#1F473D] tabular-nums focus:border-[#1F473D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1F473D]">
                      {lang === 'ar' ? 'عنوان التوصيل بالتفصيل' : 'Delivery Address'}
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-[#527A6B]/20 bg-[#EEF4F1]/50 px-4 py-3 text-sm text-[#1F473D] focus:border-[#1F473D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#1F473D]">
                      {lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold ${
                          paymentMethod === 'cod'
                            ? 'border-[#1F473D] bg-[#EEF4F1] text-[#1F473D]'
                            : 'border-[#527A6B]/15 text-[#6B7C76]'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {lang === 'ar' ? 'عند الاستلام' : 'Cash on Delivery'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold ${
                          paymentMethod === 'card'
                            ? 'border-[#1F473D] bg-[#EEF4F1] text-[#1F473D]'
                            : 'border-[#527A6B]/15 text-[#6B7C76]'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{lang === 'ar' ? 'بطاقة بنكية' : 'Card Payment'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Footer Totals */}
            {cart.length > 0 && step !== 'confirmed' && (
              <div className="border-t border-[#EEF4F1] bg-white px-6 py-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6B7C76]">
                    <span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
                    <span className="tabular-nums">
                      {cartSubtotal} {lang === 'ar' ? 'ج.م' : 'EGP'}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between font-semibold text-[#527A6B]">
                      <span>{lang === 'ar' ? 'الخصم (NABAT15)' : 'Discount (NABAT15)'}</span>
                      <span className="tabular-nums">
                        -{discountAmount} {lang === 'ar' ? 'ج.م' : 'EGP'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6B7C76]">
                    <span>{lang === 'ar' ? 'التوصيل السريع' : 'Express Delivery'}</span>
                    <span className="tabular-nums">
                      {shippingFee === 0
                        ? lang === 'ar'
                          ? 'مجاني'
                          : 'Free'
                        : `${shippingFee} ${lang === 'ar' ? 'ج.م' : 'EGP'}`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#EEF4F1] pt-2 text-base font-extrabold text-[#1F473D]">
                    <span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
                    <span className="tabular-nums">
                      {finalTotal} {lang === 'ar' ? 'ج.م' : 'EGP'}
                    </span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1F473D] py-4 text-sm font-extrabold text-white shadow-lg transition-colors hover:bg-[#527A6B]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {lang === 'ar' ? 'المتابعة للدفع' : 'Proceed to Checkout'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={orderSubmitting}
                    className="mt-4 w-full rounded-2xl bg-[#1F473D] py-4 text-sm font-extrabold text-white shadow-lg transition-colors hover:bg-[#527A6B] disabled:opacity-60"
                  >
                    {orderSubmitting
                      ? (lang === 'ar' ? 'جارٍ حفظ الطلب…' : 'Saving order…')
                      : lang === 'ar'
                      ? `تأكيد الطلب (${finalTotal} ج.م)`
                      : `Confirm Order (${finalTotal} EGP)`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
