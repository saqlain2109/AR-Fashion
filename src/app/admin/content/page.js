'use client';
import { useState, useEffect } from 'react';
import {
  Globe,
  Save,
  Upload,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  Layout,
  ShieldCheck,
  Type,
  Megaphone,
} from 'lucide-react';

export default function AdminContentPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingBrand, setUploadingBrand] = useState(false);

  useEffect(() => {
    async function loadContent() {
      try {
        const res = await fetch('/api/content');
        const data = await res.json();
        if (data.success && data.content) {
          setContent(data.content);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadContent();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleHeroImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingHero(true);
    const body = new FormData();
    body.append('files', file);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers,
        credentials: 'include',
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Upload failed');
      setContent((prev) => ({ ...prev, heroImage: data.urls[0] }));
      showToast('Hero image uploaded!');
    } catch (err) {
      setErrorMessage(err.message || 'Upload failed');
    } finally {
      setUploadingHero(false);
    }
  };

  const handleBrandImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBrand(true);
    const body = new FormData();
    body.append('files', file);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers,
        credentials: 'include',
        body,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Upload failed');
      setContent((prev) => ({ ...prev, brandStoryImage: data.urls[0] }));
      showToast('Brand story image uploaded!');
    } catch (err) {
      setErrorMessage(err.message || 'Upload failed');
    } finally {
      setUploadingBrand(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/content', {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify(content),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save content');

      setContent(data.content);
      showToast('Website content published successfully!');
    } catch (err) {
      setErrorMessage(err.message || 'Error saving content');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 size={32} className="animate-spin text-emerald-600 mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-semibold">Loading content...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Website Content Management</h1>
          <p className="text-xs text-slate-500">
            Customize homepage hero banners, typography, CTA buttons, and brand story.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-emerald-700/20 transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          <span>Publish to Storefront</span>
        </button>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-2xl flex items-center gap-2">
          <AlertCircle size={16} className="text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* 1. Hero Showcase Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Layout size={18} className="text-emerald-600" />
            <span>Homepage Hero Banner</span>
          </h2>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Hero Top Pill Badge (after Brand Name)</label>
              <input
                type="text"
                value={content.heroBadgeText || ''}
                onChange={(e) => setContent({ ...content, heroBadgeText: e.target.value })}
                placeholder="2026 Collection"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Hero Main Heading *</label>
              <input
                type="text"
                required
                value={content.heroHeading || ''}
                onChange={(e) => setContent({ ...content, heroHeading: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Hero Subtitle / Description *</label>
              <textarea
                rows={2}
                required
                value={content.heroSubheading || ''}
                onChange={(e) => setContent({ ...content, heroSubheading: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl leading-relaxed"
              />
            </div>

            {/* Hero Image */}
            <div className="space-y-2 pt-1">
              <label className="font-bold text-slate-700 block">Hero Background / Banner Image</label>
              <div className="flex items-center gap-4">
                <div className="w-32 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative group">
                  {content.heroImage ? (
                    <>
                      <img src={content.heroImage} alt="Hero" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setContent((prev) => ({ ...prev, heroImage: '' }))}
                        className="absolute inset-0 bg-black/60 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                      No Banner
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer transition-colors text-xs">
                      <Upload size={14} />
                      <span>{uploadingHero ? 'Uploading...' : 'Upload Banner Photo'}</span>
                      <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" />
                    </label>
                    {content.heroImage && (
                      <span className="text-[11px] text-emerald-600 font-semibold">Banner configured</span>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="Or enter banner URL (e.g. https://... or /uploads/...)..."
                    value={content.heroImage || ''}
                    onChange={(e) => setContent((prev) => ({ ...prev, heroImage: e.target.value }))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Buttons & Destinations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-xs">Primary Call-to-Action</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Button Label</label>
                  <input
                    type="text"
                    value={content.heroPrimaryBtnText || ''}
                    onChange={(e) => setContent({ ...content, heroPrimaryBtnText: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Destination Link</label>
                  <input
                    type="text"
                    value={content.heroPrimaryBtnLink || ''}
                    onChange={(e) => setContent({ ...content, heroPrimaryBtnLink: e.target.value })}
                    placeholder="/shop"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block text-xs">Secondary Call-to-Action</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Button Label</label>
                  <input
                    type="text"
                    value={content.heroSecondaryBtnText || ''}
                    onChange={(e) => setContent({ ...content, heroSecondaryBtnText: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Destination Link</label>
                  <input
                    type="text"
                    value={content.heroSecondaryBtnLink || ''}
                    onChange={(e) => setContent({ ...content, heroSecondaryBtnLink: e.target.value })}
                    placeholder="/#categories"
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Hero 3 Highlight Boxes & Floating Badge */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <span className="font-bold text-slate-800 block text-xs">Hero Highlight Boxes &amp; Floating Badge</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600">Highlight 1</label>
                  <input
                    type="text"
                    placeholder="Title (e.g. Free)"
                    value={content.heroHighlight1Title || ''}
                    onChange={(e) => setContent({ ...content, heroHighlight1Title: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle (e.g. Delivery in Mumbra)"
                    value={content.heroHighlight1Sub || ''}
                    onChange={(e) => setContent({ ...content, heroHighlight1Sub: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600">Highlight 2 (Auto Category Count)</label>
                  <input
                    type="text"
                    placeholder="Subtitle (e.g. Curated Categories)"
                    value={content.heroHighlight2Sub || ''}
                    onChange={(e) => setContent({ ...content, heroHighlight2Sub: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600">Highlight 3</label>
                  <input
                    type="text"
                    placeholder="Title (e.g. Direct)"
                    value={content.heroHighlight3Title || ''}
                    onChange={(e) => setContent({ ...content, heroHighlight3Title: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle (e.g. WhatsApp Styling)"
                    value={content.heroHighlight3Sub || ''}
                    onChange={(e) => setContent({ ...content, heroHighlight3Sub: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">Hero Photo Badge Title</label>
                  <input
                    type="text"
                    value={content.heroCardBadgeTitle || ''}
                    onChange={(e) => setContent({ ...content, heroCardBadgeTitle: e.target.value })}
                    placeholder="New Season Edit"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">Hero Photo Badge Link Text</label>
                  <input
                    type="text"
                    value={content.heroCardBadgeSub || ''}
                    onChange={(e) => setContent({ ...content, heroCardBadgeSub: e.target.value })}
                    placeholder="Shop Latest Styles"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Moving Marquee Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Megaphone size={18} className="text-emerald-600" />
            <span>Dark Moving Marquee Strip</span>
          </h2>
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700">
              Marquee Items (One item per line)
            </label>
            <textarea
              rows={5}
              value={(content.marqueeItems || '').split('|').join('\n')}
              onChange={(e) =>
                setContent({
                  ...content,
                  marqueeItems: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .join('|'),
                })
              }
              placeholder="Handpicked Ethnic & Contemporary Silhouettes&#10;Free Local Delivery in Mumbra&#10;Direct WhatsApp Styling & Order Support"
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl leading-relaxed font-medium"
            />
            <p className="text-[11px] text-slate-500">
              Each line appears as a separate scrolling highlight separated by gold dots.
            </p>
          </div>
        </div>

        {/* 3. Boutique Assurances Strip (4 Trust Badges) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck size={18} className="text-emerald-600" />
            <span>Boutique Assurances Strip (4 Feature Badges)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((num) => (
              <div key={num} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-xs">Badge #{num}</span>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Title</label>
                  <input
                    type="text"
                    value={content[`assurance${num}Title`] || ''}
                    onChange={(e) =>
                      setContent({ ...content, [`assurance${num}Title`]: e.target.value })
                    }
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Subtitle</label>
                  <input
                    type="text"
                    value={content[`assurance${num}Sub`] || ''}
                    onChange={(e) =>
                      setContent({ ...content, [`assurance${num}Sub`]: e.target.value })
                    }
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Homepage Section Headings */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Type size={18} className="text-emerald-600" />
            <span>Homepage Section Headings &amp; Links</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">Categories Section</span>
              <input
                type="text"
                placeholder="Eyebrow (e.g. Curated Edit)"
                value={content.categoriesEyebrow || ''}
                onChange={(e) => setContent({ ...content, categoriesEyebrow: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Heading (e.g. Shop by Category)"
                value={content.categoriesTitle || ''}
                onChange={(e) => setContent({ ...content, categoriesTitle: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
              />
              <input
                type="text"
                placeholder="Link Text (e.g. View All Outfits)"
                value={content.categoriesCtaText || ''}
                onChange={(e) => setContent({ ...content, categoriesCtaText: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">Featured Section</span>
              <input
                type="text"
                placeholder="Eyebrow (e.g. Signature Selection)"
                value={content.featuredEyebrow || ''}
                onChange={(e) => setContent({ ...content, featuredEyebrow: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Heading (e.g. Featured Pieces)"
                value={content.featuredTitle || ''}
                onChange={(e) => setContent({ ...content, featuredTitle: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
              />
              <input
                type="text"
                placeholder="Link Text (e.g. See All Featured)"
                value={content.featuredCtaText || ''}
                onChange={(e) => setContent({ ...content, featuredCtaText: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-xs">New Arrivals Section</span>
              <input
                type="text"
                placeholder="Eyebrow (e.g. Just Arrived)"
                value={content.newArrivalsEyebrow || ''}
                onChange={(e) => setContent({ ...content, newArrivalsEyebrow: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Heading (e.g. Latest Additions)"
                value={content.newArrivalsTitle || ''}
                onChange={(e) => setContent({ ...content, newArrivalsTitle: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
              />
              <input
                type="text"
                placeholder="Link Text (e.g. View All New Arrivals)"
                value={content.newArrivalsCtaText || ''}
                onChange={(e) => setContent({ ...content, newArrivalsCtaText: e.target.value })}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* 2. Brand Story / Introduction */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles size={18} className="text-emerald-600" />
            <span>Brand Story & Heritage Section</span>
          </h2>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Section Eyebrow Label</label>
              <input
                type="text"
                value={content.brandStoryEyebrow || ''}
                onChange={(e) => setContent({ ...content, brandStoryEyebrow: e.target.value })}
                placeholder="The Adaa Boutique Story"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Section Title</label>
              <input
                type="text"
                value={content.brandStoryTitle || ''}
                onChange={(e) => setContent({ ...content, brandStoryTitle: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Brand Story Narrative</label>
              <textarea
                rows={4}
                value={content.brandStoryText || ''}
                onChange={(e) => setContent({ ...content, brandStoryText: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl leading-relaxed"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="font-bold text-slate-700 block">Brand Feature Image</label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative group">
                  {content.brandStoryImage ? (
                    <>
                      <img src={content.brandStoryImage} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setContent((prev) => ({ ...prev, brandStoryImage: '' }))}
                        className="absolute inset-0 bg-black/60 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                      No Photo
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer transition-colors text-xs">
                      <Upload size={14} />
                      <span>{uploadingBrand ? 'Uploading...' : 'Upload Brand Image'}</span>
                      <input type="file" accept="image/*" onChange={handleBrandImageUpload} className="hidden" />
                    </label>
                    {content.brandStoryImage && (
                      <span className="text-[11px] text-emerald-600 font-semibold">Image ready</span>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="Or enter image URL (e.g. https://... or /uploads/...)..."
                    value={content.brandStoryImage || ''}
                    onChange={(e) => setContent((prev) => ({ ...prev, brandStoryImage: e.target.value }))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-extrabold shadow-lg shadow-emerald-700/20 transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            <span>Publish Website Content</span>
          </button>
        </div>
      </form>
    </div>
  );
}
