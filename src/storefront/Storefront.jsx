import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, SlidersHorizontal, Layers, CheckCircle } from 'lucide-react';
import ProductModal from './ProductModal';

export default function Storefront() {
  const { products, loadingProducts, setIsCartOpen, totalItemsCount } = useStore();
  const [selectedSeason, setSelectedSeason] = useState('all'); // all, summer, winter
  const [selectedProduct, setSelectedProduct] = useState(null);

  // تصفية المنتجات بناءً على الموسم صيفي/شتوي
  const filteredProducts = products.filter(product => {
    if (selectedSeason === 'all') return true;
    return product.season === selectedSeason;
  });

  return (
    <div className="w-full min-h-screen bg-white text-black relative select-none">
      
      {/* شريط الإعلانات السينمائي الماركي (Marquee) */}
      <div className="w-full bg-black text-white py-3 overflow-hidden border-b-2 border-black z-30 relative">
        <div className="animate-marquee whitespace-nowrap flex gap-8 text-xs font-black uppercase tracking-widest">
          <span>⚡ توصيل موحد لكل المحافظات بـ 60 جنيه فقط ⚡</span>
          <span>🔥 شحن مجاني تماماً عند طلب 3 قطع أو أكثر 🔥</span>
          <span>⚔️ تجربة الشارع والملابس العصرية الحصرية بمفهوم سينمائي ⚔️</span>
          {/* التكرار لضمان استمرارية الحركة البرمجية النظيفة */}
          <span>⚡ توصيل موحد لكل المحافظات بـ 60 جنيه فقط ⚡</span>
          <span>🔥 شحن مجاني تماماً عند طلب 3 قطع أو أكثر 🔥</span>
          <span>⚔️ تجربة الشارع والملابس العصرية الحصرية بمفهوم سينمائي ⚔️</span>
        </div>
      </div>

      {/* الهيدر الرئيسي (Header) */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md z-40 border-b-2 border-black px-6 py-4 flex justify-between items-center transition-all">
        <div className="flex items-center gap-3">
          {/* إطار اللوجو الحاد المصمم من اختيارك البرياني */}
          <div className="w-12 h-12 bg-black flex items-center justify-center border-2 border-black overflow-hidden transform hover:rotate-6 transition-transform">
            <span className="text-white font-black text-xl tracking-tighter">TOR</span>
          </div>
          <span className="font-black text-xl tracking-widest hidden sm:inline">TOR-STORE</span>
        </div>

        {/* زر السلة العائم */}
        <button 
          onClick={() => setIsCartOpen(true)}
          className="relative border-2 border-black p-3 bg-white font-black hover:bg-black hover:text-white transition-colors duration-300 flex items-center justify-center gap-2"
          style={{ boxShadow: '3px 3px 0px #111' }}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-xs uppercase tracking-wider hidden sm:inline">العربة</span>
          {totalItemsCount > 0 && (
            <span className="absolute -top-2 -left-2 bg-black text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-white neon-glow">
              {totalItemsCount}
            </span>
          )}
        </button>
      </header>

      {/* قسم الهيرو (Hero Section) */}
      <section className="w-full py-16 px-6 border-b-2 border-black bg-neutral-50 relative overflow-hidden flex flex-col items-center justify-center text-center">
        <div className="absolute inset-0 pointer-events-none opacity-40 mix-blend-color-burn" style={{ background: 'radial-gradient(circle at 50% 50%, var(--active-neon) 0%, transparent 60%)' }} />
        <h1 className="text-6xl sm:text-8xl font-black tracking-tighter uppercase mb-6 leading-none">
          THE NEW <br /> <span className="neon-glow text-transparent" style={{ WebkitTextStroke: '2px #111' }}>STREETWEAR</span>
        </h1>
        <p className="max-w-xl text-sm font-medium tracking-wide text-neutral-600 uppercase mb-8 leading-relaxed">
          قطع ملابس مصممة بعناية فائقة لتعكس القوة الحادة للبروتاليستية المعاصرة. لا مساومات على الجودة، الشحن مباشرة لباب منزلك.
        </p>

        {/* أزرار الفرز للمواسم (صيفي / شتوي) */}
        <div className="flex bg-black p-1.5 border border-black gap-1 z-10">
          <button 
            onClick={() => setSelectedSeason('all')}
            className={`px-6 py-2.5 text-xs font-black uppercase tracking-wider transition-all duration-200 ${selectedSeason === 'all' ? 'bg-white text-black' : 'text-white hover:text-neutral-300'}`}
          >
            كل المنتجات
          </button>
          <button 
            onClick={() => setSelectedSeason('summer')}
            className={`px-6 py-2.5 text-xs font-black uppercase tracking-wider transition-all duration-200 ${selectedSeason === 'summer' ? 'bg-white text-black' : 'text-white hover:text-neutral-300'}`}
          >
            الكوليكشن الصيفي
          </button>
          <button 
            onClick={() => setSelectedSeason('winter')}
            className={`px-6 py-2.5 text-xs font-black uppercase tracking-wider transition-all duration-200 ${selectedSeason === 'winter' ? 'bg-white text-black' : 'text-white hover:text-neutral-300'}`}
          >
            الكوليكشن الشتوي
          </button>
        </div>
      </section>

      {/* كتل العرض الفنية والمنتجات (Products Grid) */}
      <main className="w-full p-6 sm:p-12">
        {loadingProducts ? (
          <div className="w-full py-24 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-black uppercase tracking-widest">جاري جلب خطوط الموضة...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="w-full text-center py-24 border-2 border-dashed border-neutral-300">
            <span className="text-sm font-black uppercase tracking-widest text-neutral-400">لا توجد قطع ملابس متوفرة في هذا القسم حالياً.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product) => {
              // حساب إجمالي المخزون في كل المقاسات لمعرفة التوفر الفعلي
              const totalStock = product.product_variants?.reduce((sum, v) => sum + v.stock_quantity, 0) || 0;

              return (
                <div 
                  key={product.id}
                  className="bg-white border-2 border-black flex flex-col overflow-hidden group transform hover:-translate-y-1 transition-all duration-300"
                  style={{ boxShadow: '6px 6px 0px #111' }}
                >
                  {/* حاوية الصورة وعلامة نفاد المخزون */}
                  <div className="w-full h-80 bg-neutral-100 border-b-2 border-black relative overflow-hidden">
                    <img 
                      src={product.images[0]} 
                      alt={product.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    {totalStock === 0 && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center z-10">
                        <span className="bg-black text-white text-xs font-black uppercase tracking-widest px-4 py-2 border border-black">
                          نفد المخزون повністю
                        </span>
                      </div>
                    )}
                    <span className="absolute top-3 right-3 bg-black text-white text-[9px] font-black uppercase tracking-widest px-2 py-1">
                      {product.season === 'summer' ? 'صيفي' : 'شتوي'}
                    </span>
                  </div>

                  {/* بيانات وتفاصيل كارت الملابس */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-black text-lg uppercase tracking-tight mb-1 group-hover:text-neutral-700 transition-colors">
                        {product.title}
                      </h3>
                      <p className="text-xs text-neutral-500 line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-neutral-100">
                      <span className="font-black text-xl">
                        {product.price} <span className="text-xs font-bold">ج.م</span>
                      </span>
                      
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="px-4 py-2 text-xs font-black uppercase tracking-widest border border-black bg-black text-white hover:bg-white hover:text-black transition-colors duration-200"
                      >
                        عرض القطعة
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* نافذة تفاصيل المنتج المنبثقة السريعة */}
      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}
    </div>
  );
}