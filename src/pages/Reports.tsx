import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Sale, BestSellingProduct } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { format, startOfDay, subDays, eachDayOfInterval } from 'date-fns';
import { TrendingUp, DollarSign, Package, Calendar } from 'lucide-react';

const Reports: React.FC = () => {
  const { t } = useLanguage();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [dailySalesData, setDailySalesData] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<BestSellingProduct[]>([]);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const salesSnap = await getDocs(query(collection(db, 'sales'), orderBy('soldAt', 'asc')));
        const salesData = salesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
        setSales(salesData);

        // 1. Process Daily Sales (Last 7 days)
        const last7Days = eachDayOfInterval({
          start: subDays(startOfDay(new Date()), 6),
          end: startOfDay(new Date())
        });

        const dailyMap: Record<string, { date: string; sales: number; profit: number }> = {};
        last7Days.forEach(date => {
          const key = format(date, 'MMM dd');
          dailyMap[key] = { date: key, sales: 0, profit: 0 };
        });

        salesData.forEach(sale => {
          const key = format(sale.soldAt.toDate(), 'MMM dd');
          if (dailyMap[key]) {
            dailyMap[key].sales += sale.sellingPrice * sale.quantity;
            dailyMap[key].profit += sale.profit;
          }
        });

        setDailySalesData(Object.values(dailyMap));

        // 2. Process Best Sellers
        const productStats: Record<string, { name: string; quantity: number; profit: number }> = {};
        salesData.forEach(sale => {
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

      } catch (error) {
        console.error("Error fetching reports data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) return <div className="flex items-center justify-center h-full text-sm text-muted-foreground">{t('loading')}...</div>;

  return (
    <div className="space-y-6 md:space-y-8 pb-10 md:pb-0">
      <div>
        <h1 className="mobile-h1">{t('reports')}</h1>
        <p className="mobile-text-sm text-muted-foreground">{t('deep_dive_market_data')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Sales Trend */}
        <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
          <h2 className="text-base md:text-lg font-semibold mb-4 md:mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary" />
            {t('sales_trend')}
          </h2>
          <div className="h-[250px] md:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySalesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '10px' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit Trend */}
        <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
          <h2 className="text-base md:text-lg font-semibold mb-4 md:mb-6 flex items-center gap-2">
            <DollarSign size={18} className="text-emerald-500" />
            {t('profit_performance')}
          </h2>
          <div className="h-[250px] md:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '10px' }}
                />
                <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Sellers Pie */}
        <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm">
          <h2 className="text-base md:text-lg font-semibold mb-4 md:mb-6 flex items-center gap-2">
            <Package size={18} className="text-primary" />
            {t('sales_distribution')}
          </h2>
          <div className="h-[250px] md:h-[300px] w-full flex flex-col md:flex-row items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bestSellers}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="totalQuantity"
                  nameKey="productName"
                >
                  {bestSellers.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-full md:w-48 space-y-1.5 mt-4 md:mt-0">
              {bestSellers.map((item, idx) => (
                <div key={item.productId} className="flex items-center gap-2 text-[10px] md:text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="truncate flex-1">{item.productName}</span>
                  <span className="font-bold">{item.totalQuantity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Table */}
        <div className="bg-card border border-border rounded-2xl p-4 md:p-6 shadow-sm overflow-hidden">
          <h2 className="text-base md:text-lg font-semibold mb-4 md:mb-6 flex items-center gap-2">
            <Calendar size={18} className="text-primary" />
            {t('top_performing_products')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="pb-3 font-medium">{t('product')}</th>
                  <th className="pb-3 font-medium text-right">{t('quantity')}</th>
                  <th className="pb-3 font-medium text-right">{t('profit')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bestSellers.map(item => (
                  <tr key={item.productId} className="hover:bg-accent/30">
                    <td className="py-2.5 md:py-3 font-medium">{item.productName}</td>
                    <td className="py-2.5 md:py-3 text-right">{item.totalQuantity}</td>
                    <td className="py-2.5 md:py-3 text-right text-emerald-500 font-bold">DH{item.totalProfit.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
