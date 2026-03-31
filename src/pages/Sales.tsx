import React, { useEffect, useState } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  Timestamp,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Sale } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { 
  Search, 
  ShoppingCart, 
  History, 
  Plus, 
  Minus, 
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

const Sales: React.FC = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    });

    const unsubSales = onSnapshot(
      query(collection(db, 'sales'), orderBy('soldAt', 'desc'), limit(20)),
      (snap) => {
        setSales(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
      }
    );

    return () => {
      unsubProducts();
      unsubSales();
    };
  }, []);

  const addToCart = (product: Product) => {
    if (product.quantity <= 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (newQty > item.product.quantity) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleCheckout = async () => {
    if (cart.length === 0 || isProcessing) return;
    setIsProcessing(true);

    try {
      for (const item of cart) {
        const profit = (item.product.sellingPrice - item.product.purchasePrice) * item.quantity;
        
        // 1. Save Sale
        await addDoc(collection(db, 'sales'), {
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          purchasePrice: item.product.purchasePrice,
          sellingPrice: item.product.sellingPrice,
          profit,
          soldAt: Timestamp.now(),
        });

        // 2. Update Stock
        await updateDoc(doc(db, 'products', item.product.id), {
          quantity: item.product.quantity - item.quantity
        });
      }

      setCart([]);
      setSuccessMessage(t('sale_completed'));
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error("Checkout error:", error);
      alert(t('error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.sellingPrice * item.quantity), 0);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.quantity > 0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 h-full pb-16 md:pb-0">
      {/* Product Selection */}
      <div className="lg:col-span-2 space-y-4 md:space-y-6 flex flex-col">
        <div>
          <h1 className="mobile-h1">{t('new_sale')}</h1>
          <p className="mobile-text-sm text-muted-foreground">{t('select_products_to_add')}</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder={t('search_products_by_name')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 mobile-input bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none shadow-sm"
          />
        </div>

        <div className="flex-1 overflow-auto min-h-[200px]">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground text-sm">{t('loading')}...</div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="flex items-center justify-between p-3 md:p-4 bg-card border border-border rounded-xl hover:border-primary/50 hover:shadow-md transition-all text-left group"
                >
                  <div className="space-y-0.5 md:space-y-1">
                    <p className="text-sm md:text-base font-semibold group-hover:text-primary transition-colors leading-tight">{product.name}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground">{product.quantity} {t('stock')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base md:text-lg font-bold text-emerald-500">DH{product.sellingPrice.toFixed(2)}</p>
                    <div className="flex items-center justify-end gap-1 text-[9px] md:text-[10px] text-primary font-bold uppercase tracking-wider">
                      <Plus size={10} /> {t('add')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground bg-accent/20 rounded-2xl border border-dashed border-border text-sm">
              <AlertCircle size={32} className="mb-2 opacity-20" />
              <p>{t('no_available_products')}</p>
            </div>
          )}
        </div>

        {/* Recent History (Desktop only) */}
        <div className="hidden lg:block pt-6 border-t border-border">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
            <History size={16} /> {t('recent_sales_history')}
          </h3>
          <div className="space-y-2">
            {sales.slice(0, 3).map(sale => (
              <div key={sale.id} className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-accent/50">
                <span className="text-muted-foreground">{format(sale.soldAt.toDate(), 'HH:mm')}</span>
                <span className="font-medium flex-1 px-4">{sale.productName}</span>
                <span className="font-bold">DH{(sale.sellingPrice * sale.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cart / Checkout */}
      <div className="bg-card border border-border rounded-2xl flex flex-col shadow-lg overflow-hidden h-fit lg:sticky lg:top-8">
        <div className="p-4 md:p-6 border-b border-border bg-muted/30">
          <h2 className="text-lg md:text-xl font-bold flex items-center gap-2">
            <ShoppingCart size={20} className="text-primary" />
            {t('current_cart')}
          </h2>
        </div>

        <div className="flex-1 p-4 md:p-6 space-y-3 md:space-y-4 min-h-[150px] max-h-[400px] md:max-h-[500px] overflow-auto">
          {cart.length > 0 ? cart.map(item => (
            <div key={item.product.id} className="flex items-center gap-3 md:gap-4 p-2.5 md:p-3 bg-accent/30 rounded-xl">
              <div className="flex-1">
                <p className="font-semibold text-xs md:text-sm leading-tight">{item.product.name}</p>
                <p className="text-[10px] md:text-xs text-muted-foreground">DH{item.product.sellingPrice.toFixed(2)} {t('each')}</p>
              </div>
              <div className="flex items-center gap-2 md:gap-3">
                <div className="flex items-center bg-background border border-border rounded-lg overflow-hidden">
                  <button 
                    onClick={() => updateCartQuantity(item.product.id, -1)}
                    className="p-1 hover:bg-accent transition-colors"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-6 md:w-8 text-center text-xs md:text-sm font-bold">{item.quantity}</span>
                  <button 
                    onClick={() => updateCartQuantity(item.product.id, 1)}
                    className="p-1 hover:bg-accent transition-colors"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.product.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-8 md:py-12">
              <ShoppingCart size={40} className="mb-3 opacity-10" />
              <p className="text-sm">{t('empty_cart')}</p>
              <p className="text-[10px]">{t('start_adding_products')}</p>
            </div>
          )}
        </div>

        <div className="p-4 md:p-6 bg-muted/30 border-t border-border space-y-3 md:space-y-4">
          <div className="flex items-center justify-between text-base md:text-lg font-bold">
            <span>{t('total')}</span>
            <span className="text-xl md:text-2xl text-primary">DH{cartTotal.toFixed(2)}</span>
          </div>

          {successMessage && (
            <div className="flex items-center gap-2 text-emerald-500 bg-emerald-500/10 p-2.5 md:p-3 rounded-lg text-xs font-medium">
              <CheckCircle2 size={16} />
              {successMessage}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isProcessing}
            className="w-full bg-primary text-primary-foreground mobile-btn rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {isProcessing ? t('processing') : t('complete_sale')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sales;
