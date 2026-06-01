import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { X, Check, HelpCircle } from 'lucide-react';

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState(''); // سيحتوي على الـ Hex Code
  const [availableColors, setAvailableColors] = useState([]);
  const [currentVariant, setCurrentVariant] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const availableSizes = [...new Set(product.product_variants
    ?.filter(v => v.stock_quantity > 0)
    .map(v => v.size)
  )];

  useEffect(() => {
    if (selectedSize) {
      const colors = product.product_variants
        ?.filter(v => v.size === selectedSize && v.stock_quantity > 0)
        .map(v => v.color); // هنا نفترض أن v.color مخزن كـ Hex Code
      setAvailableColors([...new Set(colors)]);
      setSelectedColor('');
    }
  }, [selectedSize, product.product_variants]);

  useEffect(() => {
    if (selectedSize && selectedColor) {
      const variant = product.product_variants.find(
        v => v.size === selectedSize && v.color === selectedColor
      );
      setCurrentVariant(variant);
    }
  }, [selectedSize, selectedColor, product.product_variants]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white border-4 border-black w-full max-w-3xl flex flex-col md:flex-row relative" style={{ boxShadow: '12px 12px 0px #000' }}>
        
        <button onClick={onClose} className="absolute top-4 left-4 z-10 bg-white border-2 border-black p-1 hover:bg-black hover:text-white"><X className="w-5 h-5" /></button>

        <div className="w-full md:w-1/2 bg-neutral-100 border-b-4 md:border-b-0 md:border-l-4 border-black h-72 md:h-auto">
          <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
        </div>

        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between bg-white text-right" dir="rtl">
          <div>
            <h2 className="text-2xl font-black uppercase mb-2">{product.title}</h2>
            <div className="text-xl font-black mb-6">{product.price} ج.م</div>

            {/* اختيار المقاس */}
            <div className="mb-6">
              <span className="text-xs font-black uppercase block mb-2">اختر المقاس:</span>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map(size => (
                  <button key={size} onClick={() => setSelectedSize(size)} 
                    className={`border-2 px-4 py-2 text-xs font-black transition-all ${selectedSize === size ? 'bg-black text-white' : 'hover:border-black'}`}>
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* اختيار اللون (دوائر ملونة) */}
            {selectedSize && (
              <div className="mb-6">
                <span className="text-xs font-black uppercase block mb-2">اختر اللون:</span>
                <div className="flex gap-3">
                  {availableColors.map(colorHex => (
                    <button
                      key={colorHex}
                      onClick={() => setSelectedColor(colorHex)}
                      className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === colorHex ? 'border-black scale-110 ring-2 ring-offset-2 ring-black' : 'border-neutral-300'}`}
                      style={{ backgroundColor: colorHex }}
                      title={colorHex}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => { /* منطق الإضافة */ }}
            className="w-full py-4 text-xs font-black uppercase bg-black text-white border-2 border-black hover:bg-white hover:text-black"
          >
            إضافة إلى السلة
          </button>
        </div>
      </div>
    </div>
  );
}