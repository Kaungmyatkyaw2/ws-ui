'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { 
  DollarSign, TrendingUp, Users, ArrowUpRight, 
  ArrowDownRight, CreditCard, Wallet, Smartphone,
  Download, Calendar
} from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader, StatCard } from '@/components/common';
import { formatCurrency, cn } from '@/lib/utils';

const ChartArea = AreaChart as any;
const AreaLine = Area as any;
const X = XAxis as any;
const Y = YAxis as any;
const Grid = CartesianGrid as any;
const Tip = Tooltip as any;
const Container = ResponsiveContainer as any;
const ChartBar = BarChart as any;
const BarLine = Bar as any;
const PiePlot = PieChart as any;
const PieSlice = Pie as any;

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899'];

export default function RevenuePage() {
  const { t, i18n } = useTranslation();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['revenue-stats'],
    queryFn: () => api.getRevenueStats(),
  });

  if (isLoading) return <div className="p-8 text-center">{t('common.loading')}</div>;
  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader title="Revenue Analytics" />
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 uppercase tracking-widest hover:bg-slate-50 transition-all">
            <Calendar className="h-4 w-4" />
            Custom Range
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 items-stretch">
        <div className="h-full">
          <StatCard 
            label="Total Revenue (All Time)" 
            value={formatCurrency(stats.totalRevenue, i18n.language)}
            trend={{ value: `${stats.monthlyGrowth.toFixed(1)}%`, positive: stats.monthlyGrowth > 0 }}
            icon={DollarSign}
          />
        </div>
        <div className="h-full">
          <StatCard 
            label="Average Order Value" 
            value={formatCurrency(stats.averageOrderValue, i18n.language)}
            icon={TrendingUp}
          />
        </div>
        <div className="h-full">
          <StatCard 
            label="Monthly Growth Rate" 
            value={`${stats.monthlyGrowth.toFixed(1)}%`}
            trend={{ value: "From previous month", positive: stats.monthlyGrowth > 0 }}
            icon={ArrowUpRight}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Chart */}
        <div className="lg:col-span-2 p-8 bg-white border border-slate-200 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-50">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight font-display">Revenue Breakdown</h3>
              <p className="text-xs text-slate-400 font-medium font-display uppercase tracking-widest">Monthly Performance</p>
            </div>
          </div>

          <div className="h-[350px] w-full">
            <Container width="100%" height="100%">
              <ChartArea data={stats.monthlyBreakdown}>
                <defs>
                  <linearGradient id="colorRevenueLong" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Grid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <X 
                  dataKey="month" 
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
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                  labelStyle={{ fontSize: '10px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}
                  formatter={(value: any) => [formatCurrency(value, i18n.language), 'Revenue']}
                />
                <AreaLine 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorRevenueLong)"
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }}
                />
              </ChartArea>
            </Container>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="p-8 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col">
          <div className="space-y-1 mb-8">
            <h3 className="text-xl font-bold text-slate-800 tracking-tight font-display">Revenue by Source</h3>
            <p className="text-xs text-slate-400 font-medium font-display uppercase tracking-widest">Payment Distribution</p>
          </div>
          
          <div className="flex-1 h-[200px] w-full flex items-center justify-center relative">
            <Container width="100%" height="100%">
              <PiePlot>
                <PieSlice
                  data={stats.revenueBySource}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="amount"
                >
                  {stats.revenueBySource.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </PieSlice>
                <Tip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                   formatter={(value: any) => formatCurrency(value, i18n.language)}
                />
              </PiePlot>
            </Container>
          </div>

          <div className="space-y-4 mt-8">
            {stats.revenueBySource.map((item, i) => (
              <div key={item.source} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-sm font-bold text-slate-600">{item.source}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(item.amount, i18n.language)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Orders Chart */}
        <div className="p-8 bg-white border border-slate-200 rounded-3xl shadow-sm">
          <div className="space-y-1 mb-8">
            <h3 className="text-lg font-bold text-slate-800 tracking-tight font-display">Order Volume</h3>
            <p className="text-xs text-slate-400 font-medium font-display uppercase tracking-widest">Monthly Transaction Count</p>
          </div>
          <div className="h-[250px] w-full">
            <Container width="100%" height="100%">
              <ChartBar data={stats.monthlyBreakdown}>
                <Grid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <X 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  dy={10}
                />
                <Y 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                />
                <Tip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontSize: '10px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}
                />
                <BarLine dataKey="orders" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={24} />
              </ChartBar>
            </Container>
          </div>
        </div>

        {/* Customers Chart */}
        <div className="p-8 bg-white border border-slate-200 rounded-3xl shadow-sm">
          <div className="space-y-1 mb-8">
            <h3 className="text-lg font-bold text-slate-800 tracking-tight font-display">New Customers</h3>
            <p className="text-xs text-slate-400 font-medium font-display uppercase tracking-widest">Customer Acquisition</p>
          </div>
          <div className="h-[250px] w-full">
            <Container width="100%" height="100%">
              <ChartBar data={stats.monthlyBreakdown}>
                <Grid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <X 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                  dy={10}
                />
                <Y 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                />
                <Tip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontSize: '10px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}
                />
                <BarLine dataKey="customers" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={24} />
              </ChartBar>
            </Container>
          </div>
        </div>
      </div>
    </div>
  );
}

