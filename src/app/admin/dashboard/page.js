'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  FolderTree,
  Clock,
  CheckCheck,
  TrendingUp,
  PlusCircle,
  Boxes,
  ShoppingBag,
  ArrowRight,
  Eye,
  RefreshCw,
  Sparkles,
  IndianRupee,
  Wallet,
} from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [storeName, setStoreName] = useState('Adaa Boutique');
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');
  const [currencySymbol, setCurrencySymbol] = useState(
    (typeof window !== 'undefined' && (window.__STORE_CURRENCY_SYMBOL__ || localStorage.getItem('ar_currency_symbol'))) || '₹'
  );

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const [res, sRes] = await Promise.all([
        fetch('/api/dashboard/stats', { headers, credentials: 'include' }),
        fetch('/api/settings'),
      ]);

      if (res.status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('ar_admin_token');
          window.location.href = '/admin/login';
        }
        return;
      }

      const data = await res.json();
      if (data.success && data.stats) {
        setStats(data.stats);
      }

      const sData = await sRes.json();
      if (sData.success && sData.settings) {
        if (sData.settings.currencySymbol) setCurrencySymbol(sData.settings.currencySymbol);
        if (sData.settings.businessName) setStoreName(sData.settings.businessName);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedCatalog = async () => {
    try {
      setSeeding(true);
      setSeedMessage('');
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/seed', {
        method: 'POST',
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Seed failed');
      setSeedMessage('Sample boutique catalog loaded successfully!');
      await fetchStats();
      setTimeout(() => setSeedMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to seed catalog');
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const metricCards = [
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      accent: 'text-blue-600 bg-blue-50',
      href: '/admin/products',
    },
    {
      label: 'Published',
      value: stats?.activeProducts ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
      href: '/admin/products?status=PUBLISHED',
    },
    {
      label: 'Out of Stock',
      value: stats?.outOfStockProducts ?? 0,
      icon: AlertTriangle,
      accent: 'text-rose-600 bg-rose-50',
      href: '/admin/inventory?status=out',
    },
    {
      label: 'Categories',
      value: stats?.totalCategories ?? 0,
      icon: FolderTree,
      accent: 'text-indigo-600 bg-indigo-50',
      href: '/admin/categories',
    },
    {
      label: 'Pending Orders',
      value: stats?.pendingOrders ?? 0,
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50',
      href: '/admin/orders?status=PENDING',
    },
    {
      label: 'Confirmed',
      value: stats?.confirmedOrders ?? 0,
      icon: CheckCheck,
      accent: 'text-teal-600 bg-teal-50',
      href: '/admin/orders?status=CONFIRMED',
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Page Title & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {storeName} &mdash; Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live inventory, orders, and payment collection metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchStats}
            title="Refresh Metrics"
            className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={handleSeedCatalog}
            disabled={seeding}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
          >
            <Sparkles size={14} className={seeding ? 'animate-spin text-emerald-600' : 'text-amber-500'} />
            <span>{seeding ? 'Loading...' : 'Seed Sample Data'}</span>
          </button>

          <Link
            href="/admin/products/new"
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <PlusCircle size={15} />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {seedMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{seedMessage}</span>
        </div>
      )}

      {/* Zero Catalog Banner */}
      {!loading && stats && stats.totalProducts === 0 && stats.totalCategories === 0 && (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">Database is Empty</h3>
              <p className="text-xs text-amber-700">
                Populate sample categories and outfits with one click or add your own products.
              </p>
            </div>
          </div>
          <button
            onClick={handleSeedCatalog}
            disabled={seeding}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all shrink-0 flex items-center gap-2"
          >
            <Sparkles size={14} />
            <span>{seeding ? 'Seeding...' : 'Populate Sample Catalog'}</span>
          </button>
        </div>
      )}

      {/* 1. Primary 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {metricCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Link
              key={i}
              href={card.href}
              className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
                  {card.label}
                </span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}>
                  <Icon size={16} />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900">
                {loading ? '...' : card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* 2. Finance & Payment Collection Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              Confirmed Revenue
            </span>
            <TrendingUp size={18} className="text-emerald-400" />
          </div>
          <div className="mt-3">
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              {loading ? '...' : formatPrice(stats?.totalRevenue ?? 0, currencySymbol)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              From confirmed, processing, shipped &amp; delivered orders
            </p>
          </div>
        </div>

        <div className="bg-white border border-emerald-200/80 p-5 rounded-2xl shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Payments Received
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <IndianRupee size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl sm:text-3xl font-black text-emerald-700">
              {loading ? '...' : formatPrice(stats?.totalCollected ?? 0, currencySymbol)}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Total advance &amp; full payments recorded across orders
            </p>
          </div>
        </div>

        <div className="bg-white border border-amber-200/80 p-5 rounded-2xl shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
              Pending Balance Due
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wallet size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl sm:text-3xl font-black text-amber-700">
              {loading ? '...' : formatPrice(stats?.totalPendingBalance ?? 0, currencySymbol)}
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              {stats?.partialPaidOrders ?? 0} order(s) with partial payment
            </p>
          </div>
        </div>
      </div>

      {/* 3. Quick Operational Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Link
          href="/admin/products/new"
          className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-emerald-300 hover:shadow-md transition-all flex items-center gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PlusCircle size={20} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-800 group-hover:text-emerald-700">
              Add New Product
            </p>
            <p className="text-[11px] text-slate-500">Upload photos, sizes &amp; colours</p>
          </div>
        </Link>

        <Link
          href="/admin/inventory"
          className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-md transition-all flex items-center gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Boxes size={20} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-800 group-hover:text-blue-700">
              Inventory &amp; Stock
            </p>
            <p className="text-[11px] text-slate-500">Update variant quantities</p>
          </div>
        </Link>

        <Link
          href="/admin/orders"
          className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-amber-300 hover:shadow-md transition-all flex items-center gap-3.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <ShoppingBag size={20} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-800 group-hover:text-amber-700">
              Orders &amp; Payments
            </p>
            <p className="text-[11px] text-slate-500">Record payments &amp; print invoices</p>
          </div>
        </Link>
      </div>

      {/* 4. Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Recent Orders</h3>
            <p className="text-xs text-slate-500">
              Latest customer orders with payment &amp; fulfillment status.
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-800 transition-colors"
          >
            <span>Manage All Orders</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Paid / Due</th>
                <th className="py-3 px-4 text-center">Payment</th>
                <th className="py-3 px-4 text-center">Order Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-center">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading recent orders...
                  </td>
                </tr>
              ) : !stats?.recentOrders || stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 italic">
                    No orders recorded yet.
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order) => {
                  let badgeColor = 'bg-amber-100 text-amber-800';
                  if (order.status === 'CONFIRMED') badgeColor = 'bg-teal-100 text-teal-800';
                  else if (order.status === 'SHIPPED') badgeColor = 'bg-blue-100 text-blue-800';
                  else if (order.status === 'DELIVERED') badgeColor = 'bg-emerald-100 text-emerald-800';
                  else if (order.status === 'CANCELLED') badgeColor = 'bg-rose-100 text-rose-800';

                  const paid = order.paidAmount || 0;
                  const due = Math.max(0, (order.total || 0) - paid);
                  const payStatus = order.paymentStatus || (paid <= 0 ? 'UNPAID' : due <= 0 ? 'PAID' : 'PARTIAL');
                  const payBadge =
                    payStatus === 'PAID'
                      ? 'bg-emerald-100 text-emerald-800'
                      : payStatus === 'PARTIAL'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-600';

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-800">{order.customerName}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{order.customerPhone}</p>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {formatPrice(order.total, currencySymbol)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-emerald-700 font-bold">{formatPrice(paid, currencySymbol)}</span>
                        {due > 0 && (
                          <span className="block text-[10px] text-rose-600 font-semibold">
                            Due: {formatPrice(due, currencySymbol)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${payBadge}`}>
                          {payStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${badgeColor}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Link
                          href="/admin/orders"
                          className="inline-flex p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                          title="Open in Orders Management"
                        >
                          <Eye size={15} />
                        </Link>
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
  );
}
