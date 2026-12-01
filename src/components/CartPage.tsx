import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderReceipt } from '../types/pharmacy';
import { ShimmerImage } from './MotionPrimitives';

export const CartPage: React.FC = () => {
  const {
    lang,
    t,
    cart,
    cartCount,
    cartSubtotal,
    discountAmount,
    cartTotal,
    freeShippingThreshold,
    deliveryFee,
    updateCartQty,
    removeFromCart,
    promoCode,
    setPromoCode,
    placeOrder,
    navigateHome,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [confirmed, setConfirmed] = useState<OrderReceipt | null>(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  const shippingFee =
    cartSubtotal >= freeShippingThreshold || cartSubtotal === 0 ? 0 : deliveryFee;
  const finalTotal = cartTotal + shippingFee;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  const submitOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    if (orderSubmitting || !cart.length || !customerName.trim() || !phone.trim() || !address.trim()) return;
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
      setConfirmed(receipt);
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : 'تعذر حفظ الطلب في قاعدة البيانات.');
    } finally {
      setOrderSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#eef4f1] text-[#527a6b]">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="mt-6 text-3xl font-black text-[#1f473d]">
          {lang === 'ar' ? 'تم تأكيد الطلب' : 'Order confirmed'}
        </h1>
        <p className="mt-3 text-sm text-[#6b7c76]">
          {lang === 'ar' ? 'رقم الطلب:' : 'Order number:'} <b>{confirmed.orderNumber}</b>
        </p>
        <button type="button" onClick={navigateHome} className="mt-8 rounded-2xl bg-[#1f473d] px-6 py-3 text-sm font-bold text-white">
          {lang === 'ar' ? 'العودة للمتجر' : 'Back to store'}
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#f7faf8]">
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => window.history.back()} className="rounded-xl border border-[#527a6b]/15 bg-white p-2.5">
            <ArrowRight className="h-5 w-5 rtl:rotate-180" />
          </button>
          <h1 className="text-2xl font-black text-[#1f473d] sm:text-3xl">
            {lang === 'ar' ? `سلة التسوق (${cartCount})` : `Shopping Bag (${cartCount})`}
          </h1>
        </div>

        {cart.length === 0 ? (
          <section className="mt-8 rounded-[28px] border border-[#527a6b]/10 bg-white py-20 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-[#527a6b]/50" />
            <h2 className="mt-5 text-xl font-black">{lang === 'ar' ? 'السلة فارغة' : 'Your bag is empty'}</h2>
            <button type="button" onClick={navigateHome} className="mt-6 rounded-2xl bg-[#1f473d] px-6 py-3 text-sm font-bold text-white">
              {lang === 'ar' ? 'تصفح المنتجات' : 'Browse products'}
            </button>
          </section>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section className="space-y-4">
              <div className="rounded-2xl border border-[#527a6b]/10 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Truck className="h-5 w-5 text-[#527a6b]" />
                  {remaining === 0
                    ? lang === 'ar' ? 'شحن مجاني مفعّل' : 'Free delivery unlocked'
                    : lang === 'ar' ? `أضف ${remaining} ج.م للشحن المجاني` : `Add ${remaining} EGP for free delivery`}
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eef4f1]">
                  <div className="h-full rounded-full bg-[#527a6b]" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#527a6b]/10 bg-white">
                {cart.map((item) => (
                  <article key={`${item.product.id}-${item.selectedVariant}`} className="flex gap-4 border-b border-[#eef4f1] p-4 last:border-0 sm:p-5">
                    <ShimmerImage src={item.product.image} alt={t(item.product.name)} containerClassName="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" className="h-full w-full object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-[#527a6b]">{item.product.brand}</p>
                          <h2 className="mt-1 line-clamp-2 font-black text-[#1f473d]">{t(item.product.name)}</h2>
                        </div>
                        <button type="button" onClick={() => removeFromCart(item.product.id, item.selectedVariant)} className="h-9 w-9 shrink-0 rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="mx-auto h-4 w-4" /></button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center rounded-xl border border-[#527a6b]/15">
                          <button type="button" onClick={() => updateCartQty(item.product.id, item.selectedVariant, -1)} className="h-9 w-9"><Minus className="mx-auto h-4 w-4" /></button>
                          <span className="w-8 text-center text-sm font-black">{item.quantity}</span>
                          <button type="button" onClick={() => updateCartQty(item.product.id, item.selectedVariant, 1)} className="h-9 w-9"><Plus className="mx-auto h-4 w-4" /></button>
                        </div>
                        <b className="text-[#1f473d]">{item.product.price * item.quantity} {lang === 'ar' ? 'ج.م' : 'EGP'}</b>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <aside className="h-fit rounded-2xl border border-[#527a6b]/10 bg-white p-5">
              <form onSubmit={submitOrder} className="space-y-3">
                <h2 className="mb-4 text-lg font-black">{lang === 'ar' ? 'بيانات التوصيل' : 'Delivery details'}</h2>
                {orderError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-700">{orderError}</p>}
                <input required value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Full name'} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
                <input required value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" placeholder={lang === 'ar' ? 'رقم الموبايل' : 'Mobile number'} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
                <textarea required value={address} onChange={(event) => setAddress(event.target.value)} rows={3} placeholder={lang === 'ar' ? 'عنوان التوصيل بالتفصيل' : 'Full delivery address'} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setPaymentMethod('cod')} className={`rounded-xl border p-3 text-xs font-bold ${paymentMethod === 'cod' ? 'border-[#1f473d] bg-[#eef4f1]' : 'border-slate-200'}`}>{lang === 'ar' ? 'عند الاستلام' : 'Cash on delivery'}</button>
                  <button type="button" onClick={() => setPaymentMethod('card')} className={`rounded-xl border p-3 text-xs font-bold ${paymentMethod === 'card' ? 'border-[#1f473d] bg-[#eef4f1]' : 'border-slate-200'}`}>{lang === 'ar' ? 'بطاقة بنكية' : 'Card payment'}</button>
                </div>
                <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder={lang === 'ar' ? 'كود الخصم' : 'Promo code'} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />

                <div className="space-y-2 border-t border-[#eef4f1] pt-4 text-sm">
                  <div className="flex justify-between"><span>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span><b>{cartSubtotal} ج.م</b></div>
                  {discountAmount > 0 && <div className="flex justify-between text-[#527a6b]"><span>{lang === 'ar' ? 'الخصم' : 'Discount'}</span><b>-{discountAmount} ج.م</b></div>}
                  <div className="flex justify-between"><span>{lang === 'ar' ? 'التوصيل' : 'Delivery'}</span><b>{shippingFee === 0 ? lang === 'ar' ? 'مجاني' : 'Free' : `${shippingFee} ج.م`}</b></div>
                  <div className="flex justify-between border-t border-[#eef4f1] pt-3 text-lg"><span className="font-black">{lang === 'ar' ? 'الإجمالي' : 'Total'}</span><b>{finalTotal} ج.م</b></div>
                </div>
                <button type="submit" disabled={orderSubmitting} className="w-full rounded-2xl bg-[#1f473d] py-4 text-sm font-bold text-white disabled:opacity-60">
                  {orderSubmitting
                    ? (lang === 'ar' ? 'جارٍ حفظ الطلب…' : 'Saving order…')
                    : (lang === 'ar' ? 'تأكيد الطلب' : 'Confirm order')}
                </button>
              </form>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};
