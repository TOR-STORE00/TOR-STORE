import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { supabase } from '../supabaseClient';
import { X, Trash2, Plus, Minus, Copy, Check, Upload } from 'lucide-react';

export default function CartSidebar() {
  const { cart, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, subtotal, shippingCost, totalItemsCount } = useStore();
  
  // حالات استمارة الشراء كزائر
  const [step, setStep] = useState(1); // 1: مراجعة السلة, 2: بيانات الشحن والدفع
  const [formData, setFormData] = useState({
    fullName: '', phonePrimary: '', phoneSecondary: '', address: '', paymentMethod: 'cod'
  });
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [copiedText, setCopiedText] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [newOrderNum, setNewOrderNum] = useState('');

  if (!isCartOpen) return null;

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshotFile(e.target.files[0]);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phonePrimary || !formData.address) {
      alert('يرجى ملء كافة الحقول الإلزامية لخدمتكم بشكل صحيح');
      return;
    }
    
    setIsSubmitting(true);
    let screenshotUrl = null;

    try {
      // 1. رفع الصورة السكرين شوت إن وجدت في حال الدفع الإلكتروني
      if ((formData.paymentMethod === 'instapay' || formData.paymentMethod === 'vodafone_cash') && screenshotFile) {
        const fileExt = screenshotFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(fileName, screenshotFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('payment-proofs')
          .getPublicUrl(fileName);
          
        screenshotUrl = publicUrlData.publicUrl;
      }

      // 2. إدخال الطلب الأساسي في جدول Orders
      const totalAmount = subtotal + shippingCost;
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_name: formData.fullName,
          phone_primary: formData.phonePrimary,
          phone_secondary: formData.phoneSecondary || null,
          shipping_address: formData.address,
          payment_method: formData.paymentMethod,
          payment_proof_url: screenshotUrl,
          shipping_cost: shippingCost,
          total_amount: totalAmount,
          order_status: 'pending'
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 3. إدخال عناصر الطلب وتحديث المخزون في نفس الوقت لكل عنصر
      for (const item of cart) {
        await supabase.from('order_items').insert([{
          order_id: orderData.id,
          product_id: item.productId,
          variant_id: item.variantId,
          quantity: item.quantity,
          unit_price: item.price
        }]);

        // تحديث المخزون برمجياً بنقص الكمية المشتراة
        await supabase.rpc('decrement_stock', { 
          row_id: item.variantId, 
          quantity_to_sub: item.quantity 
        });
      }

      setNewOrderNum(orderData.order_number);
      setOrderCompleted(true);
      // مسح السلة وإعادة التعيين يمكن عملها هنا
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء معالجة الطلب، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-screen border-r-4 border-black flex flex-col justify-between text-right p-6 animate-slide-left" dir="rtl">
        
        {/* رأس السلة */}
        <div className="flex justify-between items-center border-b-2 border-black pb-4">
          <button onClick={() => setIsCartOpen(false)} className="border-2 border-black p-1 hover:bg-black hover:text-white">
            <X className="w-5 h-5" />
          </button>
          <h2 className="font-black text-xl uppercase tracking-wider">سلة المشتريات ({totalItemsCount})</h2>
        </div>

        {/* محتوى السلة المتغير */}
        <div className="flex-1 overflow-y-auto py-4">
          {orderCompleted ? (
            /* واجهة إتمام الطلب بنجاح */
            <div className="text-center py-12 flex flex-col items-center justify-center h-full">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center mb-4 border-2 border-black neon-glow text-2xl font-black">✓</div>
              <h3 className="text-2xl font-black mb-2">تم استلام طلبك بنجاح!</h3>
              <p className="text-xs text-neutral-600 mb-4">رقم طلبك المميز هو <span className="font-black text-black">#{newOrderNum}</span></p>
              <p className="text-xs text-neutral-500 max-w-xs">جاري مراجعة الطلب وتأكيده من قبل الإدارة، وسيتغير الوضع تلقائياً.</p>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-24 text-neutral-400 font-bold text-xs uppercase tracking-widest">العربة فارغة تماماً حالياً.</div>
          ) : step === 1 ? (
            /* خطوة 1: استعراض وتعديل المنتجات */
            <div className="flex flex-col gap-4">
              {cart.map(item => (
                <div key={item.variantId} className="flex gap-4 border-2 border-black p-3 bg-neutral-50 relative">
                  <img src={item.image} alt={item.title} className="w-20 h-20 object-cover border border-black" />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-black text-sm uppercase">{item.title}</h4>
                      <p className="text-[10px] text-neutral-500 font-bold">المقاس: {item.size} | اللون: {item.color}</p>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <div className="flex items-center border border-black bg-white">
                        <button onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="p-1 hover:bg-neutral-100"><Minus className="w-3 h-3" /></button>
                        <span className="px-3 text-xs font-black">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="p-1 hover:bg-neutral-100"><Plus className="w-3 h-3" /></button>
                      </div>
                      <span className="font-black text-sm">{item.price * item.quantity} ج.م</span>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(item.variantId)} className="absolute top-2 left-2 text-neutral-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          ) : (
            /* خطوة 2: استمارة الشراء كزائر الصارمة */
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="flex flex-col gap-4">
              <h3 className="font-black text-xs uppercase tracking-widest text-neutral-400 mb-2 border-b border-neutral-100 pb-1">بيانات الشحن الإلزامية</h3>
              
              <div>
                <label className="text-xs font-black block mb-1">الاسم ثلاثي *</label>
                <input required type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full border-2 border-black p-2.5 text-xs font-bold outline-hidden focus:bg-neutral-50" placeholder="محمد أحمد مصطفى" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-black block mb-1">الهاتف الأساسي *</label>
                  <input required type="tel" value={formData.phonePrimary} onChange={e => setFormData({...formData, phonePrimary: e.target.value})} className="w-full border-2 border-black p-2.5 text-xs font-bold outline-hidden text-center" placeholder="01xxxxxxxxx" />
                </div>
                <div>
                  <label className="text-xs font-black block mb-1">هاتف احتياطي</label>
                  <input type="tel" value={formData.phoneSecondary} onChange={e => setFormData({...formData, phoneSecondary: e.target.value})} className="w-full border-2 border-black p-2.5 text-xs font-bold outline-hidden text-center" placeholder="01xxxxxxxxx" />
                </div>
              </div>

              <div>
                <label className="text-xs font-black block mb-1">العنوان بالتفصيل (المحافظة/المدينة/الشارع) *</label>
                <textarea required rows="2" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full border-2 border-black p-2.5 text-xs font-bold outline-hidden resize-none" placeholder="القاهرة، مدينة نصر، شارع عباس العقاد، عمارة ٥" />
              </div>

              <h3 className="font-black text-xs uppercase tracking-widest text-neutral-400 mt-4 mb-2 border-b border-neutral-100 pb-1">طريقة الدفع المحلية</h3>
              <div className="grid grid-cols-3 gap-2">
                {[['cod', 'الدفع عند الاستلام'], ['vodafone_cash', 'فودافون كاش'], ['instapay', 'إنستا باي']].map(([method, label]) => (
                  <button key={method} type="button" onClick={() => setFormData({...formData, paymentMethod: method})} className={`border-2 p-2 text-[11px] font-black transition-all ${formData.paymentMethod === method ? 'border-black bg-black text-white' : 'border-neutral-200 bg-white text-black'}`}>
                    {label}
                  </button>
                ))}
              </div>

              {/* تعليمات الدفع الإلكتروني ونسخ البيانات ورفع السكرين شوت */}
              {formData.paymentMethod === 'vodafone_cash' && (
                <div className="bg-neutral-50 border border-black p-3 text-xs font-bold mt-2 animate-fade-in">
                  <p className="mb-2 text-neutral-600">قم بتحويل المبلغ إلى رقم المحفظة التالي:</p>
                  <div className="flex justify-between items-center bg-white border border-neutral-300 p-2 mb-3">
                    <span className="font-black tracking-wider">01035893972</span>
                    <button type="button" onClick={() => handleCopy('01035893972')} className="text-neutral-500 hover:text-black flex items-center gap-1">{copiedText ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}</button>
                  </div>
                  <label className="block font-black text-[11px] mb-1">ارفاق لقطة شاشة التحويل (Screenshot) *</label>
                  <input required type="file" accept="image/*" onChange={handleFileChange} className="text-[11px]" />
                </div>
              )}

              {formData.paymentMethod === 'instapay' && (
                <div className="bg-neutral-50 border border-black p-3 text-xs font-bold mt-2 animate-fade-in">
                  <p className="mb-2 text-neutral-600">قم بتحويل المبلغ إلى عنوان إنستا باي التالي:</p>
                  <div className="flex justify-between items-center bg-white border border-neutral-300 p-2 mb-3">
                    <span className="font-black tracking-wider">torstore@instapay</span>
                    <button type="button" onClick={() => handleCopy('torstore@instapay')} className="text-neutral-500 hover:text-black flex items-center gap-1">{copiedText ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}</button>
                  </div>
                  <label className="block font-black text-[11px] mb-1">ارفاق لقطة شاشة التحويل (Screenshot) *</label>
                  <input required type="file" accept="image/*" onChange={handleFileChange} className="text-[11px]" />
                </div>
              )}
            </form>
          )}
        </div>

        {/* فوتر السلة لحساب الفواتير والإجراءات */}
        {!orderCompleted && cart.length > 0 && (
          <div className="border-t-2 border-black pt-4 bg-white">
            <div className="flex justify-between items-center mb-1 text-xs font-bold text-neutral-500">
              <span>إجمالي المنتجات:</span>
              <span>{subtotal} ج.م</span>
            </div>
            <div className="flex justify-between items-center mb-3 text-xs font-bold text-neutral-500">
              <span>مصاريف الشحن:</span>
              <span>{shippingCost === 0 ? <span className="text-green-600 font-black">شحن مجاني</span> : `${shippingCost} ج.م`}</span>
            </div>
            <div className="flex justify-between items-center mb-4 text-base font-black border-t border-neutral-100 pt-2">
              <span>الإجمالي الكلي:</span>
              <span className="text-xl">{subtotal + shippingCost} ج.م</span>
            </div>

            {step === 1 ? (
              <button 
                onClick={() => setStep(2)}
                className="w-full py-4 text-xs font-black uppercase tracking-widest bg-black text-white border-2 border-black hover:bg-white hover:text-black transition-all"
                style={{ boxShadow: '4px 4px 0px #000' }}
              >
                الانتقال لبيانات الشحن والدفع
              </button>
            ) : (
              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setStep(1)} 
                  disabled={isSubmitting}
                  className="px-4 border-2 border-black font-black text-xs hover:bg-neutral-100"
                >
                  عودة
                </button>
                <button 
                  form="checkout-form"
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-4 text-xs font-black uppercase tracking-widest bg-black text-white border-2 border-black hover:bg-white hover:text-black transition-all disabled:bg-neutral-400 disabled:border-neutral-400 flex items-center justify-center gap-2"
                  style={{ boxShadow: isSubmitting ? 'none' : '4px 4px 0px #000' }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري تأكيد طلبك...
                    </>
                  ) : 'تأكيد إتمام الشراء الفوري'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}