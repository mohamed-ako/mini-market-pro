import React, { useEffect, useState } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  Timestamp,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Category } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Filter, 
  X,
  Package,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

const Products: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    quantity: 0,
    purchasePrice: 0,
    sellingPrice: 0,
    categoryId: '',
  });

  useEffect(() => {
    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), orderBy('createdAt', 'desc')),
      (snap) => {
        setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
        setLoading(false);
      }
    );

    const unsubCategories = onSnapshot(collection(db, 'categories'), (snap) => {
      setCategories(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
    });

    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        quantity: product.quantity,
        purchasePrice: product.purchasePrice,
        sellingPrice: product.sellingPrice,
        categoryId: product.categoryId,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        quantity: 0,
        purchasePrice: 0,
        sellingPrice: 0,
        categoryId: categories[0]?.id || '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), {
          ...formData,
        });
      } else {
        await addDoc(collection(db, 'products'), {
          ...formData,
          createdAt: Timestamp.now(),
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving product:", error);
      alert(t('error'));
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    if (window.confirm(t('confirm_product_delete'))) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mobile-h1">{t('products')}</h1>
          <p className="mobile-text-sm text-muted-foreground">{t('products_desc')}</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-primary text-primary-foreground mobile-btn rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          <Plus size={18} />
          {t('add_product')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 bg-card p-3 md:p-4 rounded-xl border border-border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            placeholder={t('search_products')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 min-w-[160px]">
          <Filter size={16} className="text-muted-foreground" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-background border border-border rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
          >
            <option value="all">{t('all_categories')}</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Grid/Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 text-muted-foreground text-[10px] md:text-xs uppercase tracking-wider">
                <th className="px-4 md:px-6 py-3 md:py-4 font-semibold">{t('product')}</th>
                <th className="hidden sm:table-cell px-4 md:px-6 py-3 md:py-4 font-semibold">{t('category')}</th>
                <th className="px-4 md:px-6 py-3 md:py-4 font-semibold">{t('quantity')}</th>
                <th className="px-4 md:px-6 py-3 md:py-4 font-semibold">{t('price')}</th>
                <th className="px-4 md:px-6 py-3 md:py-4 font-semibold text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground text-sm">{t('loading')}...</td></tr>
              ) : filteredProducts.length > 0 ? filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-accent/30 transition-colors">
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="hidden xs:flex w-8 h-8 md:w-10 md:h-10 bg-accent rounded-lg items-center justify-center text-primary">
                        <Package size={16} />
                      </div>
                      <div>
                        <p className="font-medium text-sm md:text-base leading-tight">{product.name}</p>
                        <span className="sm:hidden text-[10px] text-muted-foreground">
                          {categories.find(c => c.id === product.categoryId)?.name || 'Unknown'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell px-4 md:px-6 py-3 md:py-4">
                    <span className="text-xs px-2 py-1 bg-accent rounded-md">
                      {categories.find(c => c.id === product.categoryId)?.name || 'Unknown'}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="flex items-center gap-1.5">
                      <span className={cn(
                        "font-semibold text-sm md:text-base",
                        product.quantity <= 5 ? "text-destructive" : "text-foreground"
                      )}>
                        {product.quantity}
                      </span>
                      {product.quantity <= 5 && (
                        <AlertCircle size={14} className="text-destructive" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="text-[10px] md:text-sm">
                      <p className="text-muted-foreground hidden md:block">{t('buy')}: DH{product.purchasePrice.toFixed(2)}</p>
                      <p className="font-semibold text-emerald-500">DH{product.sellingPrice.toFixed(2)}</p>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-3 md:py-4 text-right">
                    <div className="flex items-center justify-end gap-1 md:gap-2">
                      <button 
                        onClick={() => handleOpenModal(product)}
                        className="p-1.5 md:p-2 hover:bg-accent rounded-md text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      {isAdmin && (
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 md:p-2 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground text-sm">{t('no_products')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 md:p-6 border-b border-border">
              <h2 className="text-lg md:text-xl font-bold">{editingProduct ? t('edit_product') : t('add_new_product')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-accent rounded-full">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{t('product_name')}</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full mobile-input bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('category')}</label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full mobile-input bg-background border border-border rounded-lg outline-none"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('initial_stock')}</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full mobile-input bg-background border border-border rounded-lg outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('purchase_price')} (DH)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full mobile-input bg-background border border-border rounded-lg outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">{t('selling_price')} (DH)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full mobile-input bg-background border border-border rounded-lg outline-none"
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 mobile-btn border border-border rounded-lg font-medium hover:bg-accent transition-colors"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 mobile-btn bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  {editingProduct ? t('update') : t('add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
