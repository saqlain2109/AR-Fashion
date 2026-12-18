'use client';
import { useState, useEffect } from 'react';
import UniversalDataTable from '@/components/admin/UniversalDataTable';
import Portal from '@/components/ui/Portal';
import {
  ShoppingBag,
  Eye,
  CheckCircle,
  Clock,
  Truck,
  CheckCheck,
  XCircle,
  Printer,
  FileText,
  Save,
  X,
  Loader2,
  ExternalLink,
  MessageSquare,
  IndianRupee,
  Wallet,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // Order Details Drawer/Modal & Invoice Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [storeSettings, setStoreSettings] = useState(null);
  const [statusVal, setStatusVal] = useState('PENDING');
  const [internalNotesVal, setInternalNotesVal] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  // Payment Entry State
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payReference, setPayReference] = useState('');
  const [payNote, setPayNote] = useState('');
  const [recordingPayment, setRecordingPayment] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState(
    (typeof window !== 'undefined' && (window.__STORE_CURRENCY_SYMBOL__ || localStorage.getItem('ar_currency_symbol'))) || '₹'
  );

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const url = selectedStatusFilter !== 'ALL'
        ? `/api/orders?status=${selectedStatusFilter}`
        : '/api/orders';

      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(url, { headers, credentials: 'include' });
      const data = await res.json();
      if (data.success && data.orders) {
        setOrders(data.orders);
      }

      const sRes = await fetch('/api/settings');
      const sData = await sRes.json();
      if (sData.success && sData.settings) {
        setStoreSettings(sData.settings);
        if (sData.settings.currencySymbol) {
          setCurrencySymbol(sData.settings.currencySymbol);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [selectedStatusFilter]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const openOrderDrawer = (order) => {
    setSelectedOrder(order);
    setStatusVal(order.status);
    setInternalNotesVal(order.internalNotes || '');
    setPayAmount('');
    setPayMethod('UPI');
    setPayReference('');
    setPayNote('');
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const numericAmount = parseFloat(payAmount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert('Please enter a valid payment amount greater than 0.');
      return;
    }

    setRecordingPayment(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          addPayment: {
            amount: numericAmount,
            method: payMethod,
            reference: payReference,
            note: payNote,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Payment of ${formatPrice(numericAmount, currencySymbol)} recorded!`);
        setSelectedOrder(data.order);
        setPayAmount('');
        setPayReference('');
        setPayNote('');
        fetchOrders();
      } else {
        alert(data.error || 'Failed to record payment');
      }
    } catch (err) {
      alert('Error recording payment');
    } finally {
      setRecordingPayment(false);
    }
  };

  const handleRemovePayment = async (paymentId) => {
    if (!selectedOrder || !confirm('Remove this payment entry?')) return;
    setRecordingPayment(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ removePaymentId: paymentId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Payment entry removed.');
        setSelectedOrder(data.order);
        fetchOrders();
      } else {
        alert(data.error || 'Failed to remove payment');
      }
    } catch (err) {
      alert('Error removing payment');
    } finally {
      setRecordingPayment(false);
    }
  };

  const handleSaveOrderChanges = async () => {
    if (!selectedOrder) return;
    setSavingOrder(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          status: statusVal,
          internalNotes: internalNotesVal,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Order ${selectedOrder.orderNumber} updated!`);
        setSelectedOrder(data.order);
        fetchOrders();
      } else {
        alert(data.error || 'Failed to update order');
      }
    } catch (e) {
      alert('Error updating order');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDeleteOrder = async (order) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Order deleted`);
        fetchOrders();
      } else {
        alert(data.error || 'Failed to delete order');
      }
    } catch (e) {
      alert('Failed to delete order');
    }
  };

  const handlePrintInvoice = (order) => {
    if (!order) return;
    const brandName = storeSettings?.businessName || 'Adaa Boutique';
    const phone = storeSettings?.primaryPhone || '';
    const email = storeSettings?.businessEmail || '';
    const address = storeSettings?.address || '';

    const itemsRows = (order.items || [])
      .map(
        (item, idx) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #eee;">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #eee;">
            <strong>${item.productName}</strong><br/>
            <span style="font-size:11px;color:#666;">Colour: ${item.colour} | Size: ${item.size}${item.sku ? ` | SKU: ${item.sku}` : ''}</span>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;">${formatPrice(item.unitPrice, currencySymbol)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #eee;text-align:right;font-weight:bold;">${formatPrice(item.totalPrice, currencySymbol)}</td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice INV-${order.orderNumber} | ${brandName}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #22161A; margin: 0; padding: 32px; background: #fff; }
    .box { max-width: 780px; margin: 0 auto; border: 1px solid #e5d8dc; border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #B01453; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; color: #B01453; margin: 0 0 4px 0; }
    .muted { color: #666; font-size: 12px; line-height: 1.5; }
    .inv-meta { text-align: right; font-size: 12px; }
    .inv-title { font-size: 18px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #22161A; margin: 0 0 6px 0; }
    .grid { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 24px; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th { background: #FCF9F7; text-align: left; padding: 10px 8px; border-bottom: 2px solid #e5d8dc; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #5C4D52; }
    .totals { width: 280px; margin-left: auto; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .grand { border-top: 2px solid #22161A; margin-top: 6px; padding-top: 10px; font-size: 16px; font-weight: 800; color: #B01453; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #eee; font-size: 11px; color: #777; text-align: center; }
    @media print { body { padding: 0; } .box { border: none; } }
  </style>
</head>
<body>
  <div class="box">
    <div class="header">
      <div>
        <h1 class="brand">${brandName}</h1>
        <div class="muted">
          ${address ? `${address}<br/>` : ''}
          ${phone ? `Phone / WhatsApp: ${phone}<br/>` : ''}
          ${email ? `Email: ${email}` : ''}
        </div>
      </div>
      <div class="inv-meta">
        <div class="inv-title">Order Invoice</div>
        <div><strong>Invoice No:</strong> INV-${order.orderNumber}</div>
        <div><strong>Order ID:</strong> ${order.orderNumber}</div>
        <div><strong>Date:</strong> ${formatDate(order.createdAt)}</div>
        <div><strong>Status:</strong> ${order.status}</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div style="font-size:11px;text-transform:uppercase;color:#888;font-weight:700;margin-bottom:4px;">Billed &amp; Shipped To</div>
        <div style="font-weight:700;font-size:14px;">${order.customerName}</div>
        <div class="muted">
          Phone: ${order.customerPhone}<br/>
          ${order.deliveryAddress}${order.city ? `, ${order.city}` : ''}${order.postalCode ? ` - ${order.postalCode}` : ''}
        </div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:36px;">#</th>
          <th>Item Description</th>
          <th style="text-align:center;width:60px;">Qty</th>
          <th style="text-align:right;width:110px;">Unit Price</th>
          <th style="text-align:right;width:110px;">Amount</th>
        </tr>
      </thead>
      <tbody>${itemsRows}</tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>Subtotal:</span><span>${formatPrice(order.subtotal, currencySymbol)}</span></div>
      <div class="totals-row"><span>Delivery Charge:</span><span>${order.shippingCharge === 0 ? 'FREE' : formatPrice(order.shippingCharge, currencySymbol)}</span></div>
      <div class="totals-row grand"><span>Total Amount:</span><span>${formatPrice(order.total, currencySymbol)}</span></div>
      <div class="totals-row" style="color:#059669;font-weight:700;margin-top:6px;"><span>Paid Amount:</span><span>${formatPrice(order.paidAmount || 0, currencySymbol)}</span></div>
      <div class="totals-row" style="font-weight:800;color:${Math.max(0, (order.total || 0) - (order.paidAmount || 0)) > 0 ? '#be123c' : '#059669'};">
        <span>Balance Due:</span>
        <span>${Math.max(0, (order.total || 0) - (order.paidAmount || 0)) === 0 ? 'PAID IN FULL' : formatPrice(Math.max(0, (order.total || 0) - (order.paidAmount || 0)), currencySymbol)}</span>
      </div>
    </div>

    <div class="footer">
      Thank you for shopping with ${brandName}. For any support, reach us on ${phone || email}.
    </div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=860,height=900');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      label: 'Order ID',
      sortable: true,
      render: (val) => (
        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
          {val}
        </span>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer Name',
      sortable: true,
      render: (val, row) => (
        <div>
          <p className="font-bold text-slate-800">{val}</p>
          <p className="text-[11px] font-mono text-slate-400 mt-0.5">{row.customerPhone}</p>
        </div>
      ),
    },
    {
      key: 'itemsSummary',
      label: 'Ordered Items',
      sortable: false,
      render: (_, row) => (
        <div>
          <p className="font-semibold text-slate-800">
            {row.items?.length || 0} product(s)
          </p>
          <p className="text-[11px] text-slate-400 truncate max-w-xs">
            {row.items?.map((i) => `${i.productName} (${i.colour}-${i.size}) x${i.quantity}`).join(', ')}
          </p>
        </div>
      ),
    },
    {
      key: 'city',
      label: 'Delivery City',
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-semibold text-slate-700">{val}</span>
          <p className="text-[10px] text-slate-400 truncate max-w-xs">{row.deliveryAddress}</p>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Total & Paid',
      sortable: true,
      render: (val, row) => {
        const paid = row.paidAmount || 0;
        const due = Math.max(0, (val || 0) - paid);
        return (
          <div>
            <span className="font-black text-slate-900">{formatPrice(val, currencySymbol)}</span>
            <div className="text-[10px] mt-0.5 space-x-1.5">
              <span className="text-emerald-700 font-bold">Paid: {formatPrice(paid, currencySymbol)}</span>
              {due > 0 && (
                <span className="text-rose-600 font-bold">Due: {formatPrice(due, currencySymbol)}</span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      sortable: true,
      render: (val, row) => {
        const paid = row.paidAmount || 0;
        const status = val || (paid <= 0 ? 'UNPAID' : paid >= row.total ? 'PAID' : 'PARTIAL');
        const badge =
          status === 'PAID'
            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
            : status === 'PARTIAL'
            ? 'bg-amber-100 text-amber-800 border-amber-200'
            : 'bg-slate-100 text-slate-600 border-slate-200';
        return (
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border tracking-wider ${badge}`}>
            {status}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Order Status',
      sortable: true,
      render: (val) => {
        let badge = 'bg-amber-100 text-amber-800 border-amber-200';
        if (val === 'CONFIRMED') badge = 'bg-teal-100 text-teal-800 border-teal-200';
        else if (val === 'PROCESSING') badge = 'bg-indigo-100 text-indigo-800 border-indigo-200';
        else if (val === 'SHIPPED') badge = 'bg-blue-100 text-blue-800 border-blue-200';
        else if (val === 'DELIVERED') badge = 'bg-emerald-100 text-emerald-800 border-emerald-200';
        else if (val === 'CANCELLED') badge = 'bg-rose-100 text-rose-800 border-rose-200';

        return (
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border tracking-wider ${badge}`}>
            {val}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      label: 'Order Date',
      sortable: true,
      isDate: true,
      render: (val) => formatDate(val),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage('')} className="text-slate-400 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Orders &amp; Payments
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Track customer orders, record partial or full payments, update delivery status, and print invoices.
            </p>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/80 text-[11px] font-bold">
            {['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  selectedStatusFilter === st
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                {st === 'ALL' ? 'All Orders' : st}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Live Order & Payment Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Showing Orders
            </span>
            <span className="text-xl font-black text-slate-900 mt-1 block">
              {orders.length}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
              Pending Confirmation
            </span>
            <span className="text-xl font-black text-amber-700 mt-1 block">
              {orders.filter((o) => o.status === 'PENDING').length}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Total Received
            </span>
            <span className="text-xl font-black text-emerald-700 mt-1 block">
              {formatPrice(
                orders.reduce((s, o) => s + (o.paidAmount || 0), 0),
                currencySymbol
              )}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
              Balance Due
            </span>
            <span className="text-xl font-black text-rose-700 mt-1 block">
              {formatPrice(
                orders
                  .filter((o) => o.status !== 'CANCELLED')
                  .reduce((s, o) => s + Math.max(0, (o.total || 0) - (o.paidAmount || 0)), 0),
                currencySymbol
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Universal Data Table */}
      <UniversalDataTable
        title="Orders"
        data={orders}
        columns={columns}
        defaultSortKey="createdAt"
        defaultSortDir="desc"
        customRowActions={(ord) => (
          <button
            type="button"
            onClick={() => setInvoiceOrder(ord)}
            title="Print / View Invoice"
            className="p-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:text-amber-700 hover:bg-amber-50 hover:border-amber-200 transition-all"
          >
            <Printer size={14} />
          </button>
        )}
        onView={(ord) => openOrderDrawer(ord)}
        onEdit={(ord) => openOrderDrawer(ord)}
        onDelete={(ord) => handleDeleteOrder(ord)}
      />

      {/* Order Details & Status Drawer (Portal) */}
      {selectedOrder && (
        <Portal>
          <div className="fixed inset-0 z-[9999] bg-slate-950/60 backdrop-blur-xs flex justify-end">
            <div className="bg-white w-full max-w-2xl h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
              {/* Drawer Top Header */}
              <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={20} className="text-emerald-400" />
                    <h3 className="font-black text-base tracking-tight">
                      Order: {selectedOrder.orderNumber}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Placed on {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(selectedOrder)}
                    title="View & Print Invoice"
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Printer size={14} />
                    <span>Invoice</span>
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-700 printable-area">
                {/* 1. Status & WhatsApp Direct Contact */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-bold text-slate-800 text-sm">Update Order Status:</label>
                    <select
                      value={statusVal}
                      onChange={(e) => setStatusVal(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl font-bold text-xs"
                    >
                      <option value="PENDING">Pending WhatsApp Confirmation</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
                    <a
                      href={`https://wa.me/${selectedOrder.customerPhone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] text-white font-bold rounded-xl text-xs hover:bg-[#20ba59] transition-colors"
                    >
                      <MessageSquare size={14} />
                      <span>Chat Customer on WhatsApp</span>
                    </a>
                    <span className="text-slate-400 text-[11px]">
                      Customer Phone: <strong>{selectedOrder.customerPhone}</strong>
                    </span>
                  </div>
                </div>

                {/* 2. Customer & Delivery Information */}
                <div className="border border-slate-200 rounded-2xl p-4 space-y-2 bg-white">
                  <h4 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">
                    Customer & Shipping Details
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Customer Name:</span>
                      <strong className="text-slate-800">{selectedOrder.customerName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Phone / WhatsApp:</span>
                      <strong className="text-slate-800 font-mono">{selectedOrder.customerPhone}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">City:</span>
                      <strong className="text-slate-800">{selectedOrder.city}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Postal Code:</span>
                      <strong className="text-slate-800">{selectedOrder.postalCode || 'N/A'}</strong>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 block">Delivery Address:</span>
                      <p className="text-slate-800 font-medium">{selectedOrder.deliveryAddress}</p>
                    </div>
                    {selectedOrder.notes && (
                      <div className="col-span-2 p-2 bg-amber-50 rounded-xl border border-amber-200">
                        <span className="font-bold text-amber-800 block">Customer Instructions:</span>
                        <p className="text-amber-900">{selectedOrder.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Ordered Items List */}
                <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-3">
                  <h4 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">
                    Ordered Products ({selectedOrder.items?.length || 0})
                  </h4>

                  <div className="divide-y divide-slate-100">
                    {selectedOrder.items?.map((item) => (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border shrink-0">
                            {item.productImage ? (
                              <img src={item.productImage} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[9px] text-slate-400">
                                No Img
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-xs">{item.productName}</p>
                            <p className="text-[11px] text-slate-500">
                              Colour: <strong>{item.colour}</strong> | Size: <strong>{item.size}</strong>
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">SKU: {item.sku}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="font-extrabold text-slate-900">
                            {formatPrice(item.totalPrice, currencySymbol)}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {item.quantity} × {formatPrice(item.unitPrice, currencySymbol)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Financial Breakdown */}
                  <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal:</span>
                      <span className="font-bold text-slate-800">{formatPrice(selectedOrder.subtotal, currencySymbol)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Delivery Fee:</span>
                      <span className="font-bold text-slate-800">
                        {selectedOrder.shippingCharge === 0 ? 'FREE' : formatPrice(selectedOrder.shippingCharge, currencySymbol)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-100">
                      <span>Estimated Total:</span>
                      <span className="text-emerald-700">{formatPrice(selectedOrder.total, currencySymbol)}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Payment Tracker & Record Payment */}
                <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Wallet size={16} className="text-emerald-600" />
                      <h4 className="font-bold text-slate-800 text-sm">Payment Tracking</h4>
                    </div>
                    {(() => {
                      const paid = selectedOrder.paidAmount || 0;
                      const pStatus =
                        selectedOrder.paymentStatus ||
                        (paid <= 0 ? 'UNPAID' : paid >= selectedOrder.total ? 'PAID' : 'PARTIAL');
                      const badge =
                        pStatus === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : pStatus === 'PARTIAL'
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200';
                      return (
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${badge}`}>
                          {pStatus}
                        </span>
                      );
                    })()}
                  </div>

                  {/* Summary Trio */}
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Order Total</span>
                      <span className="text-sm font-black text-slate-900">
                        {formatPrice(selectedOrder.total, currencySymbol)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="text-[10px] text-emerald-700 uppercase font-bold block">Received</span>
                      <span className="text-sm font-black text-emerald-700">
                        {formatPrice(selectedOrder.paidAmount || 0, currencySymbol)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                      <span className="text-[10px] text-rose-700 uppercase font-bold block">Balance Due</span>
                      <span className="text-sm font-black text-rose-700">
                        {formatPrice(Math.max(0, (selectedOrder.total || 0) - (selectedOrder.paidAmount || 0)), currencySymbol)}
                      </span>
                    </div>
                  </div>

                  {/* Record New Payment Form */}
                  <form onSubmit={handleRecordPayment} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-800 text-xs">Add Payment Received</span>
                      {Math.max(0, (selectedOrder.total || 0) - (selectedOrder.paidAmount || 0)) > 0 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPayAmount(
                                String(Math.round(Math.max(0, (selectedOrder.total || 0) - (selectedOrder.paidAmount || 0)) / 2))
                              )
                            }
                            className="px-2 py-0.5 bg-white border border-slate-300 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                          >
                            50% Advance
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPayAmount(
                                String(Math.max(0, (selectedOrder.total || 0) - (selectedOrder.paidAmount || 0)))
                              )
                            }
                            className="px-2 py-0.5 bg-emerald-600 text-white rounded-lg text-[10px] font-bold hover:bg-emerald-700"
                          >
                            Full Balance
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">
                          Amount ({currencySymbol}) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          step="any"
                          required
                          placeholder="e.g. 500"
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">
                          Payment Mode
                        </label>
                        <select
                          value={payMethod}
                          onChange={(e) => setPayMethod(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                        >
                          <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                          <option value="CASH">Cash</option>
                          <option value="BANK_TRANSFER">Bank Transfer</option>
                          <option value="CARD">Card</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">
                          UTR / Reference (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. GPay #4821"
                          value={payReference}
                          onChange={(e) => setPayReference(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">
                          Note (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Advance booking"
                          value={payNote}
                          onChange={(e) => setPayNote(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={recordingPayment}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {recordingPayment ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Plus size={14} />
                      )}
                      <span>Record Payment</span>
                    </button>
                  </form>

                  {/* Payment History */}
                  {selectedOrder.payments && selectedOrder.payments.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Payment History ({selectedOrder.payments.length})
                      </p>
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                        {selectedOrder.payments.map((p) => (
                          <div key={p.id} className="p-2.5 bg-white flex items-center justify-between gap-2">
                            <div>
                              <p className="font-bold text-slate-900 text-xs">
                                {formatPrice(p.amount, currencySymbol)}{' '}
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 ml-1">
                                  {p.method}
                                </span>
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {formatDate(p.paidAt)}
                                {p.reference ? ` • Ref: ${p.reference}` : ''}
                                {p.note ? ` • ${p.note}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemovePayment(p.id)}
                              disabled={recordingPayment}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                              title="Delete payment entry"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 5. Internal Notes Editor */}
                <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-indigo-600" />
                    <h4 className="font-bold text-slate-800 text-sm">Internal Staff Notes</h4>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Add notes regarding payment confirmation, courier consignment numbers, or customer communication.
                  </p>
                  <textarea
                    rows={3}
                    value={internalNotesVal}
                    onChange={(e) => setInternalNotesVal(e.target.value)}
                    placeholder="e.g. Courier tracking #DELHIVERY-8849. Paid advance UPI ₹500..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  Close
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(selectedOrder)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <FileText size={14} />
                    <span>Generate Invoice</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveOrderChanges}
                    disabled={savingOrder}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-700/20 flex items-center gap-2 disabled:opacity-50"
                  >
                    {savingOrder ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    <span>Save Updates</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Printable Invoice Modal */}
      {invoiceOrder && (
        <Portal>
          <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
              <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Invoice Preview &mdash; INV-{invoiceOrder.orderNumber}
                  </h3>
                  <p className="text-[11px] text-slate-500">Ready to print or save as PDF</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePrintInvoice(invoiceOrder)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer size={14} />
                    <span>Print / Save PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-xs text-slate-700">
                <div className="flex flex-wrap justify-between gap-4 border-b-2 border-[#B01453] pb-4">
                  <div>
                    <h2 className="font-serif-luxury text-2xl font-bold text-[#B01453]">
                      {storeSettings?.businessName || 'Adaa Boutique'}
                    </h2>
                    {storeSettings?.address && (
                      <p className="text-slate-500 mt-1">{storeSettings.address}</p>
                    )}
                    <p className="text-slate-500">
                      {storeSettings?.primaryPhone || ''} {storeSettings?.businessEmail ? `• ${storeSettings.businessEmail}` : ''}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-extrabold uppercase tracking-wider text-slate-900">Order Invoice</p>
                    <p className="mt-1"><strong>Invoice:</strong> INV-{invoiceOrder.orderNumber}</p>
                    <p><strong>Order ID:</strong> {invoiceOrder.orderNumber}</p>
                    <p><strong>Date:</strong> {formatDate(invoiceOrder.createdAt)}</p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Billed &amp; Shipped To
                  </p>
                  <p className="font-bold text-slate-900 text-sm">{invoiceOrder.customerName}</p>
                  <p className="text-slate-600 mt-0.5">Phone: {invoiceOrder.customerPhone}</p>
                  <p className="text-slate-600">
                    {invoiceOrder.deliveryAddress}
                    {invoiceOrder.city ? `, ${invoiceOrder.city}` : ''}
                    {invoiceOrder.postalCode ? ` - ${invoiceOrder.postalCode}` : ''}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b-2 border-slate-200 text-[11px] uppercase text-slate-500">
                        <th className="py-2 pr-2">#</th>
                        <th className="py-2 pr-2">Item</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-2 text-right">Rate</th>
                        <th className="py-2 pl-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(invoiceOrder.items || []).map((item, idx) => (
                        <tr key={item.id}>
                          <td className="py-2.5 pr-2 text-slate-500">{idx + 1}</td>
                          <td className="py-2.5 pr-2">
                            <p className="font-bold text-slate-900">{item.productName}</p>
                            <p className="text-[11px] text-slate-500">
                              {item.colour} &bull; Size {item.size} {item.sku ? `• ${item.sku}` : ''}
                            </p>
                          </td>
                          <td className="py-2.5 px-2 text-center font-semibold">{item.quantity}</td>
                          <td className="py-2.5 px-2 text-right">{formatPrice(item.unitPrice, currencySymbol)}</td>
                          <td className="py-2.5 pl-2 text-right font-bold text-slate-900">
                            {formatPrice(item.totalPrice, currencySymbol)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-slate-200 pt-4 max-w-xs ml-auto space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-bold text-slate-900">{formatPrice(invoiceOrder.subtotal, currencySymbol)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Charge:</span>
                    <span className="font-bold text-slate-900">
                      {invoiceOrder.shippingCharge === 0 ? 'FREE' : formatPrice(invoiceOrder.shippingCharge, currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-black text-[#B01453] border-t-2 border-slate-900 pt-2">
                    <span>Total:</span>
                    <span>{formatPrice(invoiceOrder.total, currencySymbol)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold pt-1">
                    <span>Paid Amount:</span>
                    <span>{formatPrice(invoiceOrder.paidAmount || 0, currencySymbol)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-slate-900">
                    <span>Balance Due:</span>
                    <span>
                      {Math.max(0, (invoiceOrder.total || 0) - (invoiceOrder.paidAmount || 0)) === 0
                        ? 'PAID IN FULL'
                        : formatPrice(Math.max(0, (invoiceOrder.total || 0) - (invoiceOrder.paidAmount || 0)), currencySymbol)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
