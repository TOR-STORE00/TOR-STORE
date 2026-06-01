import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const StoreContext = createContext();

export const themes = {
  'matrix-green': { name: 'الأخضر الفسفوري', hex: '#00ff66' },
  'cyber-purple': { name: 'البنفسجي السايبر', hex: '#bc00dd' },
  'neon-cyan': { name: 'السماوي المضيء', hex: '#00f0ff' }
};

export function StoreProvider({ children }) {
  const [storeSettings, setStoreSettings] = useState(null);
  const [activeTheme, setActiveTheme] = useState('matrix-green');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // 1. جلب إعدادات المتجر والسمة النشطة
  useEffect(() => {
    async function fetchSettings() {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .single();
      
      if (!error && data) {
        setStoreSettings(data);
        setActiveTheme(data.neon_theme || 'matrix-green');
        // تحديث المتغير البرمجي في CSS ديناميكياً
        const themeHex = themes[data.neon_theme]?.hex || '#00ff66';
        document.documentElement.style.setProperty('--active-neon', themeHex);
      }
    }
    fetchSettings();
  }, []);

  // 2. جلب المنتجات مع المتغيرات (المقاسات والألوان والمخزون)
  useEffect(() => {
    async function fetchProducts() {
      setLoadingProducts(true);
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          product_variants (*)
        `)
        .eq('is_available', true);

      if (!error && data) {
        setProducts(data);
      }
      setLoadingProducts(false);
    }
    fetchProducts();
  }, []);

  // 3. دالة تتبع وزيادة عداد الزوار اليومي بصيغة آمنة
  const logVisitor = async () => {
    try {
      // نرسل طلباً لتسجيل الزيارة، وقاعدة البيانات تتعامل مع الـ IP بشكل مشفر تلقائياً
      await supabase.from('visitor_logs').insert([{ ip_address_hashed: 'client_visit' }]);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    logVisitor();
  }, []);

  // 4. عمليات سلة المشتريات الاحترافية
  const addToCart = (product, variant, quantity = 1) => {
    if (!variant || variant.stock_quantity <= 0) return 'نفد المخزون من هذا المقاس/اللون';

    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (item) => item.variantId === variant.id
      );

      if (existingItemIndex > -1) {
        const currentQty = prevCart[existingItemIndex].quantity;
        const newQty = currentQty + quantity;
        
        // شرط الأمان: أقصى كمية 10 قطع من نفس الصنف
        if (newQty > 10) return prevCart;
        // شرط المخزون
        if (newQty > variant.stock_quantity) return prevCart;

        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].quantity = newQty;
        return updatedCart;
      } else {
        return [...prevCart, {
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          price: product.price,
          image: product.images[0],
          size: variant.size,
          color: variant.color,
          maxStock: variant.stock_quantity,
          quantity: quantity
        }];
      }
    });
    return null;
  };

  const removeFromCart = (variantId) => {
    setCart((prevCart) => prevCart.filter((item) => item.variantId !== variantId));
  };

  const updateQuantity = (variantId, newQty) => {
    if (newQty < 1 || newQty > 10) return;
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.variantId === variantId && newQty <= item.maxStock
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  // 5. حساب الإجماليات والشحن الموحد والمجاني
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  // شحن مجاني إذا كانت القطع تساوى أو تتجاوز عتبة الشحن المجاني (مثلاً 3 قطع)
  const isFreeShipping = storeSettings ? totalItemsCount >= storeSettings.free_shipping_threshold : false;
  const shippingCost = cart.length === 0 ? 0 : (isFreeShipping ? 0 : 60);

  return (
    <StoreContext.Provider value={{
      storeSettings,
      activeTheme,
      products,
      loadingProducts,
      cart,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      subtotal,
      shippingCost,
      totalItemsCount
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);