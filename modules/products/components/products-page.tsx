'use client';

import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Plus, Package, Edit, Trash2, X } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader, StatusBadge } from '@/components/common';
import { formatCurrency, cn } from '@/lib/utils';
import { Link } from '@/lib/router';

export default function ProductsPage() {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  
  const { data: productsResult, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.listProducts({}),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.listCategories(),
  });

  const filteredAndSortedProducts = useMemo(() => {
    if (!productsResult?.data) return [];

    let filtered = [...productsResult.data];

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.nameEn.toLowerCase().includes(q) || 
        p.nameMy.toLowerCase().includes(q) || 
        p.sku.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(p => p.categoryId === categoryFilter);
    }

    // Active status filter
    if (activeFilter !== 'all') {
      const isActive = activeFilter === 'active';
      filtered = filtered.filter(p => p.isActive === isActive);
    }

    // Stock status filter
    if (stockFilter !== 'all') {
      filtered = filtered.filter(p => {
        const stock = p.hasVariants 
          ? (p.variants?.reduce((sum, v) => sum + v.stock, 0) || 0) 
          : p.stock;
        
        if (stockFilter === 'out_of_stock') return stock === 0;
        if (stockFilter === 'low_stock') return stock > 0 && stock <= 5;
        if (stockFilter === 'in_stock') return stock > 5;
        return true;
      });
    }

    // Sort by low stock first
    return filtered.sort((a, b) => {
      const stockA = a.hasVariants 
        ? (a.variants?.reduce((sum, v) => sum + v.stock, 0) || 0) 
        : a.stock;
      const stockB = b.hasVariants 
        ? (b.variants?.reduce((sum, v) => sum + v.stock, 0) || 0) 
        : b.stock;

      const isLowA = stockA <= 5 && stockA > 0;
      const isLowB = stockB <= 5 && stockB > 0;
      const isOutA = stockA === 0;
      const isOutB = stockB === 0;

      // Prioritize out of stock and low stock
      if ((isLowA || isOutA) && !(isLowB || isOutB)) return -1;
      if (!(isLowA || isOutA) && (isLowB || isOutB)) return 1;

      // If both are low/out or both are in stock, keep original order (or sort by name)
      return (i18n.language === 'my' ? a.nameMy : a.nameEn).localeCompare(
        i18n.language === 'my' ? b.nameMy : b.nameEn
      );
    });
  }, [productsResult, search, categoryFilter, stockFilter, activeFilter, i18n.language]);

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStockFilter('all');
    setActiveFilter('all');
  };

  const hasActiveFilters = search || categoryFilter !== 'all' || stockFilter !== 'all' || activeFilter !== 'all';

  return (
    <div className="space-y-6">
      <PageHeader 
        title={t('products.title')} 
        actions={
          <Link to="/products/new" className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
            <Plus className="h-4 w-4" />
            {t('products.newProduct')}
          </Link>
        }
      />

      <div className="space-y-4">
        {/* Toolbar */}
        <div className="bg-white border rounded-lg p-4 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('common.search')}
                className="w-full bg-white pl-9 pr-4 py-2 rounded-md border text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-10"
              />
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex gap-3">
              {/* Category Filter */}
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white px-3 py-2 rounded-md border text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-10 min-w-[140px]"
              >
                <option value="all">{t('products.allCategories')}</option>
                {categories?.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {i18n.language === 'my' ? cat.nameMy : cat.nameEn}
                  </option>
                ))}
              </select>

              {/* Stock Status Filter */}
              <select 
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="bg-white px-3 py-2 rounded-md border text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-10 min-w-[140px]"
              >
                <option value="all">{t('products.filters.stock.all')}</option>
                <option value="in_stock">{t('products.filters.stock.inStock')}</option>
                <option value="low_stock">{t('products.filters.stock.lowStock')}</option>
                <option value="out_of_stock">{t('products.filters.stock.outOfStock')}</option>
              </select>

              {/* Active Status Filter */}
              <select 
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="bg-white px-3 py-2 rounded-md border text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring h-10 min-w-[140px]"
              >
                <option value="all">{t('products.filters.active.all')}</option>
                <option value="active">{t('products.filters.active.active')}</option>
                <option value="disabled">{t('products.filters.active.disabled')}</option>
              </select>

              {hasActiveFilters && (
                <button 
                  onClick={resetFilters}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-dashed text-slate-400 hover:text-slate-600 hover:border-slate-300 transition-colors text-sm font-medium h-10"
                >
                  <X className="h-4 w-4" />
                  {t('common.reset')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table/Grid */}
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-sm font-bold text-slate-500 uppercase border-b font-display">
                  <th className="px-6 py-4 w-16"></th>
                  <th className="px-6 py-4">{t('products.name')}</th>
                  <th className="px-6 py-4">{t('products.sku')}</th>
                  <th className="px-6 py-4">{t('products.price')}</th>
                  <th className="px-6 py-4">{t('products.stock')}</th>
                  <th className="px-6 py-4">{t('products.active')}</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y text-base">
                {isLoadingProducts ? (
                   Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={7} className="px-6 py-4 h-16 bg-slate-50/20"></td>
                    </tr>
                   ))
                ) : filteredAndSortedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-24 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <Package className="h-12 w-12 mb-4 opacity-20" />
                        <p className="text-lg font-medium">{t('products.noProductsFound')}</p>
                        <p className="text-sm">{t('products.tryAdjustingFilters')}</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAndSortedProducts.map((product) => {
                    const category = categories?.find(c => c.id === product.categoryId);
                    const stock = product.hasVariants 
                      ? (product.variants?.reduce((s, v) => s + v.stock, 0) || 0) 
                      : product.stock;
                    
                    return (
                      <tr key={product.id} className={cn(
                        "hover:bg-slate-50/50 transition-colors",
                        (stock <= 5 && stock > 0) && "bg-amber-50/30",
                        stock === 0 && "bg-red-50/30"
                      )}>
                        <td className="px-6 py-4">
                          <div className="w-10 h-10 rounded-md border bg-slate-50 overflow-hidden shrink-0">
                            <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                          </div>
                        </td>
                        <td className="px-6 py-4 text-base">
                          <div className="font-bold text-slate-900 leading-snug">{i18n.language === 'my' ? product.nameMy : product.nameEn}</div>
                          <div className="text-xs uppercase text-slate-400 font-bold font-display mt-0.5">
                            {t('products.category')}: {i18n.language === 'my' ? category?.nameMy : category?.nameEn}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-sm text-slate-500 font-medium">{product.sku}</td>
                        <td className="px-6 py-4 font-bold">{formatCurrency(product.price, i18n.language)}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                               "font-bold font-display text-lg",
                               stock <= 5 ? "text-destructive" : "text-slate-900"
                            )}>{stock}</span>
                            {stock === 0 ? (
                              <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-lg font-bold uppercase font-display border border-red-200">
                                {t('products.outOfStock')}
                              </span>
                            ) : stock <= 5 ? (
                              <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-lg font-bold uppercase font-display border border-amber-200">
                                {t('products.lowStockWarning')}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={product.isActive ? 'active' : 'disabled'} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link to={`/products/${product.id}`} className="p-2 rounded-md hover:bg-accent text-muted-foreground transition-colors">
                               <Edit className="h-4 w-4" />
                            </Link>
                            <button className="p-2 rounded-md hover:bg-accent text-destructive transition-colors">
                               <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


