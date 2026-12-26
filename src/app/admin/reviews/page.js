'use client';
import { useState, useEffect } from 'react';
import UniversalDataTable from '@/components/admin/UniversalDataTable';
import { MessageSquare, CheckCircle, X } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/reviews?admin=true', {
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success && data.reviews) {
        setReviews(data.reviews);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleDelete = async (review) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/reviews/${review.id}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Comment deleted successfully');
        setReviews((prev) => prev.filter((r) => r.id !== review.id));
      } else {
        alert(data.error || 'Failed to delete comment');
      }
    } catch (e) {
      alert('Failed to delete comment');
    }
  };

  const columns = [
    {
      key: 'product',
      label: 'Product',
      sortable: false,
      getRawValue: (row) => row.product?.name || '',
      render: (_, row) => (
        <div className="flex items-center gap-2.5 min-w-[180px]">
          <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            {row.product?.mainImage ? (
              <img
                src={row.product.mainImage}
                alt={row.product?.name || ''}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-semibold">
                No Img
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 leading-snug truncate max-w-[200px]">
              {row.product?.name || 'Deleted Product'}
            </p>
            {row.product?.slug && (
              <p className="text-[10px] font-mono text-slate-400 truncate max-w-[200px]">
                /product/{row.product.slug}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Customer Name',
      sortable: true,
      render: (val) => (
        <span className="font-semibold text-slate-800">{val}</span>
      ),
    },
    {
      key: 'comment',
      label: 'Comment',
      sortable: false,
      render: (val) => (
        <p className="text-xs text-slate-600 whitespace-normal break-words max-w-md">
          {val}
        </p>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date Posted',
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

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquare size={22} className="text-emerald-600" />
            <span>Product Reviews</span>
          </h1>
          <p className="text-xs text-slate-500">
            See which product has which comment. Delete any comment you do not want on the store.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          Total Comments: {reviews.length}
        </div>
      </div>

      {/* Reviews Table */}
      <UniversalDataTable
        title="Reviews"
        data={reviews}
        columns={columns}
        defaultSortKey="createdAt"
        defaultSortDir="desc"
        onDelete={(review) => handleDelete(review)}
        emptyMessage={loading ? 'Loading comments...' : 'No comments yet.'}
      />
    </div>
  );
}
