'use client';
import { useState, useRef } from 'react';
import { MessageSquare, Send, Loader2, CheckCircle, User, PenLine, X } from 'lucide-react';

function formatReviewDate(value) {
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function ProductReviews({ productId, initialReviews = [] }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [state, setState] = useState('idle'); // 'idle' | 'posting' | 'done'
  const [error, setError] = useState('');
  const submitLockRef = useRef(false);

  const openForm = () => {
    setError('');
    setShowForm(true);
  };

  const closeForm = () => {
    if (state === 'posting') return;
    setShowForm(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    const cleanName = name.trim();
    const cleanComment = comment.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (cleanComment.length < 3) {
      setError('Please write your comment.');
      return;
    }

    submitLockRef.current = true;
    setState('posting');
    setError('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          name: cleanName,
          comment: cleanComment,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not post your comment.');
      }

      setReviews((prev) => [data.review, ...prev]);
      setName('');
      setComment('');
      setState('done');
      setTimeout(() => {
        submitLockRef.current = false;
        setState('idle');
        setShowForm(false);
      }, 1000);
    } catch (err) {
      setError(err.message || 'Could not post your comment.');
      submitLockRef.current = false;
      setState('idle');
    }
  };

  return (
    <section id="reviews" className="border-t border-[#EDE2E5] pt-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare size={20} className="text-[#B01453]" />
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#22161A] tracking-tight">
            Customer Reviews
          </h2>
          {reviews.length > 0 && (
            <span className="text-xs font-bold text-[#B01453] bg-[#FDF2F6] border border-[#F9CEE0] px-2.5 py-1 rounded-full">
              {reviews.length}
            </span>
          )}
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={openForm}
            className="btn-berry px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm tracking-wide flex items-center gap-2 active:scale-[0.99] cursor-pointer"
          >
            <PenLine size={15} />
            <span>Write Review</span>
          </button>
        )}
      </div>

      {/* Review Form (opens on button click) */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-5 sm:p-6 rounded-3xl border border-[#EDE2E5] shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#22161A]">Write your review</p>
            <button
              type="button"
              onClick={closeForm}
              disabled={state === 'posting'}
              aria-label="Close review form"
              className="w-8 h-8 rounded-full border border-[#EDE2E5] text-[#8A797F] hover:text-[#B01453] hover:border-[#F9CEE0] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            >
              <X size={15} />
            </button>
          </div>

          {error && (
            <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="review-name" className="text-xs font-semibold text-[#3A2B30] block">
              Your Name <span className="text-[#B01453]">*</span>
            </label>
            <input
              id="review-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              placeholder="e.g. Priya Sharma"
              disabled={state === 'posting'}
              autoFocus
              className="w-full px-4 py-3 rounded-2xl border border-[#EDE2E5] bg-[#FCF9F7] text-sm text-[#22161A] placeholder:text-[#A8969B] focus:outline-none focus:border-[#B01453] focus:ring-2 focus:ring-[#B01453]/15 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="text-xs font-semibold text-[#3A2B30] block">
              Your Comment <span className="text-[#B01453]">*</span>
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              placeholder="Tell us about the fabric, fit and quality..."
              disabled={state === 'posting'}
              className="w-full px-4 py-3 rounded-2xl border border-[#EDE2E5] bg-[#FCF9F7] text-sm text-[#22161A] placeholder:text-[#A8969B] focus:outline-none focus:border-[#B01453] focus:ring-2 focus:ring-[#B01453]/15 transition-all resize-y"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              disabled={state !== 'idle'}
              className={`px-6 py-3 rounded-full font-bold text-xs sm:text-sm tracking-wide transition-all flex items-center justify-center gap-2 ${
                state === 'done'
                  ? 'bg-[#059669] text-white'
                  : 'btn-berry active:scale-[0.99] cursor-pointer'
              } ${state === 'posting' ? 'btn-processing' : ''}`}
            >
              {state === 'posting' ? (
                <Loader2 size={16} className="btn-spinner" />
              ) : state === 'done' ? (
                <CheckCircle size={16} />
              ) : (
                <Send size={16} />
              )}
              <span>
                {state === 'posting'
                  ? 'Posting Comment...'
                  : state === 'done'
                  ? 'Comment Posted'
                  : 'Post Comment'}
              </span>
            </button>
            <button
              type="button"
              onClick={closeForm}
              disabled={state === 'posting'}
              className="px-5 py-3 rounded-full border border-[#EDE2E5] text-xs sm:text-sm font-bold text-[#5C4D52] hover:border-[#F9CEE0] hover:text-[#B01453] transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Review List */}
      {reviews.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-dashed border-[#EDE2E5] text-center">
          <p className="text-sm font-semibold text-[#3A2B30]">No reviews yet</p>
          <p className="text-xs text-[#8A797F] mt-1">
            Be the first to share your thoughts about this piece.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white p-5 rounded-2xl border border-[#EDE2E5] shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FDF2F6] border border-[#F9CEE0] text-[#B01453] flex items-center justify-center shrink-0 font-bold text-sm uppercase">
                  {review.name?.charAt(0) || <User size={16} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <p className="text-sm font-bold text-[#22161A] break-words">
                      {review.name}
                    </p>
                    <span className="text-[11px] text-[#8A797F]" suppressHydrationWarning>
                      {formatReviewDate(review.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C4D52] leading-relaxed whitespace-pre-line mt-1.5 break-words">
                    {review.comment}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
