'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { 
  TrendingUp, ShoppingCart, Users, Package, 
  ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader, StatCard, StatusBadge } from '@/components/common';
import { cn, formatCurrency } from '@/lib/utils';
import { Link } from '@/lib/router';

const ChartArea = AreaChart as any;
const AreaLine = Area as any;
const X = XAxis as any;
const Y = YAxis as any;
const Grid = CartesianGrid as any;
const Tip = Tooltip as any;
const Container = ResponsiveContainer as any;

// Dummy data for when real data is missing or "All Time" is selected
const DUMMY_TREND = [
  { date: 'Jan', revenue: 450000, orderCount: 24 },
  { date: 'Feb', revenue: 520000, orderCount: 28 },
  { date: 'Mar', revenue: 480000, orderCount: 22 },
  { date: 'Apr', revenue: 610000, orderCount: 35 },
  { date: 'May', revenue: 550000, orderCount: 30 },
  { date: 'Jun', revenue: 670000, orderCount: 42 },
  { date: 'Jul', revenue: 720000, orderCount: 45 },
  { date: 'Aug', revenue: 690000, orderCount: 40 },
  { date: 'Sep', revenue: 850000, orderCount: 52 },
  { date: 'Oct', revenue: 920000, orderCount: 58 },
  { date: 'Nov', revenue: 880000, orderCount: 55 },
  { date: 'Dec', revenue: 1100000, orderCount: 75 },
];

export default function OverviewPage() {
  const { t, i18n } = useTranslation();
  
  const [timeRange, setTimeRange] = React.useState('30d');
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['overview'],
    queryFn: () => api.getOverview(),
  });

  if (isLoading) return <div className="p-8 text-center">{t('common.loading')}</div>;
  if (!stats) return null;

  // Simulate range changes or use dummy data
  let chartData: any[] = stats.revenueTrend || [];
  if (chartData.length === 0 || timeRange === 'all') {
    chartData = DUMMY_TREND;
  } else if (timeRange === '7d') {
    chartData = chartData.slice(-7);
  } else if (timeRange === '30d') {
    chartData = chartData.slice(-30);
  }

  return (
    <div className="space-y-8">
      <PageHeader title={t('overview.title')} />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 items-stretch">
        <div className="h-full">
          <StatCard 
            label={t('overview.revenueToday')} 
            value={formatCurrency(stats.revenueToday, i18n.language)}
            trend={{ value: "+12.5%", positive: true }}
            icon={TrendingUp}
          />
        </div>
        <Link to="/orders?status=pending" className="h-full">
          <StatCard 
            label={t('overview.pendingReview')} 
            value={stats.ordersPendingReview}
            trend={{ value: "Priority", positive: false }}
            icon={Clock}
          />
        </Link>
        <div className="h-full">
          <StatCard 
            label={t('overview.ordersToday')} 
            value={stats.ordersToday}
            trend={{ value: "+3", positive: true }}
            icon={ShoppingCart}
          />
        </div>
        <div className="h-full">
          <StatCard 
            label={t('overview.lowStock')} 
            value={stats.lowStockProducts}
            trend={{ value: "Action needed", positive: false }}
            icon={Package}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-7">
        {/* Revenue Chart */}
        <div className="lg:col-span-4 p-8 bg-white border border-slate-200 rounded-3xl shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-slate-50 gap-4">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-slate-800 tracking-tight font-display">{t('overview.revenueTrend')}</h3>
              <p className="text-sm text-slate-500 font-medium">{timeRange === 'all' ? 'Historical performance' : `Revenue insights for the last ${timeRange === '7d' ? '7 days' : '30 days'}`}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <select 
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 uppercase tracking-widest outline-none focus:bg-white focus:border-indigo-500 transition-all cursor-pointer shadow-sm"
              >
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>

          <div className="h-[350px] w-full mt-4">
            <Container width="100%" height="100%">
              <ChartArea data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Grid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <X 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  dy={15}
                />
                <Y 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  tickFormatter={(val: any) => `${val/1000}k`}
                />
                <Tip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                  labelStyle={{ fontSize: '10px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}
                  cursor={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '4 4' }}
                  formatter={(value: any) => [formatCurrency(value, i18n.language), 'Revenue']}
                />
                <AreaLine 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)"
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }}
                />
              </ChartArea>
            </Container>
          </div>
        </div>

        {/* Top Products */}
        <div className="lg:col-span-3 p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">{t('overview.topProducts')}</h3>
            <Link to="/products" className="text-xs text-indigo-600 font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-5">
            {stats.topProducts.map((item, i) => (
              <div key={item.product.id} className="flex items-center gap-4">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-50 border shrink-0">
                  <img src={item.product.images[0]} alt="" className="object-cover w-full h-full" />
                  <div className="absolute top-0 left-0 bg-slate-900/80 text-white text-xs w-6 h-6 flex items-center justify-center rounded-br-xl font-bold font-display">
                    {i + 1}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{i18n.language === 'my' ? item.product.nameMy : item.product.nameEn}</p>
                  <p className="text-xs text-slate-400 font-medium">{item.soldCount} units sold</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">{formatCurrency(item.revenue, i18n.language)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">{t('overview.recentOrders')}</h3>
          <Link to="/orders" className="text-xs font-bold text-indigo-600 px-4 py-2 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-sm font-bold text-slate-500 uppercase border-b border-slate-100 font-display">
                <th className="px-6 py-4">{t('orders.orderId')}</th>
                <th className="px-6 py-4">{t('orders.customer')}</th>
                <th className="px-6 py-4">{t('orders.total')}</th>
                <th className="px-6 py-4">{t('orders.status')}</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y text-base">
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{order.id}</td>
                  <td className="px-6 py-4">{order.customerName}</td>
                  <td className="px-6 py-4 font-semibold">{formatCurrency(order.total, i18n.language)}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link to={`/orders/${order.id}`} className="text-xs font-medium bg-secondary px-3 py-1.5 rounded-md hover:bg-secondary/80">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


