import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Sale, BestSellingProduct } from '../types';
import { 
  TrendingUp, 
  Package, 
  DollarSign, 
  AlertTriangle,
  ArrowUpRight,
  ShoppingCart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

const Dashboard: React.FC = () => {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalProfit: 0,
    lowStockCount: 0,
  });
  const [bestSellers, setBestSellers] = useState<BestSellingProduct[]>([]);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 1. Fetch Products for stats
        const productsSnap = await getDocs(collection(db, 'products'));
        const products = productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        
        // 2. Fetch Sales for stats and best sellers
        const salesSnap = await getDocs(collection(db, 'sales'));
        const sales = salesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));

        // 3. Calculate Stats
        const totalProfit = sales.reduce((sum, sale) => sum + sale.profit, 0);
        const lowStockCount = products.filter(p => p.quantity <= 5).length;

        setStats({
          totalProducts: products.length,
          totalSales: sales.length,
          totalProfit,
          lowStockCount,
        });

        // 4. Calculate Best Sellers
        const productStats: Record<string, { name: string; quantity: number; profit: number }> = {};
        sales.forEach(sale => {
          if (!productStats[sale.productId]) {
            productStats[sale.productId] = { name: sale.productName, quantity: 0, profit: 0 };
          }
          productStats[sale.productId].quantity += sale.quantity;
          productStats[sale.productId].profit += sale.profit;
        });

        const sortedBestSellers = Object.entries(productStats)
          .map(([id, data]) => ({
            productId: id,
            productName: data.name,
            totalQuantity: data.quantity,
            totalProfit: data.profit,
          }))
          .sort((a, b) => b.totalQuantity - a.totalQuantity)
          .slice(0, 5);

        setBestSellers(sortedBestSellers);

        // 5. Recent Sales
        const recentSalesQuery = query(collection(db, 'sales'), orderBy('soldAt', 'desc'), limit(5));
        const recentSalesSnap = await getDocs(recentSalesQuery);
        setRecentSales(recentSalesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchDashboardData();
    }
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <AlertTriangle size={48} className="text-yellow-500 mb-4" />
        <h2 className="text-2xl font-bold">{t('access_denied')}</h2>
        <p className="text-muted-foreground">{t('admin_only_dashboard')}</p>
      </div>
    );
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full">{t('loading')}</div>;
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="mobile-h1">{t('dashboard')}</h1>
        <p className="mobile-text-sm text-muted-foreground">{t('dashboard_desc')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard 
          title={t('total_products')} 
          value={stats.totalProducts} 
          icon={<Package className="text-blue-500" size={18} />} 
          description={t('items_in_inventory')}
        />
        <StatCard 
          title={t('total_sales')} 
          value={stats.totalSales} 
          icon={<ArrowUpRight className="text-green-500" size={18} />} 
          description={t('transactions_completed')}
        />
        <StatCard 
          title={t('total_profit')} 
          value={`DH${stats.totalProfit.toFixed(2)}`} 
          icon={<DollarSign className="text-emerald-500" size={18} />} 
          description={t('net_earnings')}
        />
        <StatCard 
          title={t('low_stock')} 
          value={stats.lowStockCount} 
          icon={<AlertTriangle className="text-amber-500" size={18} />} 
          description={t('items_needing_restock')}
          highlight={stats.lowStockCount > 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Best Sellers */}
        <div className="bg-card border border-border rounded-xl mobile-card-padding">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
              <TrendingUp size={18} className="text-primary" />
              {t('best_selling')}
            </h2>
          </div>
          <div className="space-y-3 md:space-y-4">
            {bestSellers.length > 0 ? bestSellers.map((product, idx) => (
              <div key={product.productId} className="flex items-center justify-between p-2.5 md:p-3 bg-accent/50 rounded-lg">
                <div className="flex items-center gap-2 md:gap-3">
                  <span className="text-[10px] md:text-xs font-bold text-muted-foreground w-4">{idx + 1}</span>
                  <div>
                    <p className="text-sm md:text-base font-medium leading-tight">{product.productName}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground">{product.totalQuantity} {t('units_sold')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm md:text-base font-semibold text-emerald-500">+DH{product.totalProfit.toFixed(2)}</p>
                  <p className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground">{t('profit')}</p>
                </div>
              </div>
            )) : (
              <p className="text-center text-muted-foreground py-8 text-sm">{t('no_sales_yet')}</p>
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-card border border-border rounded-xl mobile-card-padding">
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <h2 className="text-base md:text-lg font-semibold flex items-center gap-2">
              <ShoppingCart size={18} className="text-primary" />
              {t('recent_sales')}
            </h2>
          </div>
          <div className="space-y-3 md:space-y-4">
            {recentSales.length > 0 ? recentSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between p-2 md:p-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm md:text-base font-medium leading-tight">{sale.productName}</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground">
                    {format(sale.soldAt.toDate(), 'MMM dd, HH:mm')} • {sale.quantity} {t('items')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm md:text-base font-semibold">DH{ (sale.sellingPrice * sale.quantity).toFixed(2) }</p>
                  <p className="text-[9px] md:text-[10px] text-emerald-500 font-medium">+DH{sale.profit.toFixed(2)} {t('profit')}</p>
                </div>
              </div>
            )) : (
              <p className="text-center text-muted-foreground py-8 text-sm">{t('no_recent_transactions')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, description, highlight = false }: any) => (
  <div className={cn(
    "bg-card border border-border rounded-xl p-4 md:p-6 transition-all hover:shadow-md",
    highlight && "border-amber-500/50 bg-amber-500/5"
  )}>
    <div className="flex items-center justify-between mb-3 md:mb-4">
      <p className="text-xs md:text-sm font-medium text-muted-foreground">{title}</p>
      <div className="p-1.5 md:p-2 bg-accent rounded-lg">{icon}</div>
    </div>
    <div className="space-y-0.5 md:space-y-1">
      <h3 className="text-xl md:text-2xl font-bold">{value}</h3>
      <p className="text-[10px] md:text-xs text-muted-foreground">{description}</p>
    </div>
  </div>
);

export default Dashboard;
