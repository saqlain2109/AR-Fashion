'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldCheck, ArrowRight, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { DEFAULT_BRAND_NAME, DEFAULT_LOGO_PATH } from '@/lib/seo';
import BrandWordmark from '@/components/ui/BrandWordmark';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      if (data.token && typeof window !== 'undefined') {
        localStorage.setItem('ar_admin_token', data.token);
      }
      router.push('/admin/dashboard');
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F7] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="relative w-full max-w-md bg-white border border-[#EDE2E5] rounded-3xl p-7 sm:p-9 shadow-xl shadow-[#24141B]/5 text-[#22161A]">
        {/* Brand Crest */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border border-[#E9DCC7] bg-white flex items-center justify-center shadow-sm mb-3">
            <img
              src={DEFAULT_LOGO_PATH}
              alt={DEFAULT_BRAND_NAME}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="mb-1 flex justify-center">
            <BrandWordmark name={DEFAULT_BRAND_NAME} size="lg" />
          </div>
          <p className="text-[11px] text-[#9F723B] mt-1.5 uppercase tracking-[0.2em] font-semibold">
            Store Management Portal
          </p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A2B30]">Administrator Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A797F]" />
              <input
                type="email"
                name="ar_admin_email"
                required
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter administrator email"
                className="w-full pl-10 pr-4 py-2.5 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl text-sm text-[#22161A] placeholder:text-[#A8959C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#3A2B30]">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A797F]" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="ar_admin_pass"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-11 py-2.5 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl text-sm text-[#22161A] placeholder:text-[#A8959C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8A797F] hover:text-[#B01453] transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 btn-berry font-bold rounded-full text-xs sm:text-sm transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#F3EAED] text-center">
          <p className="text-[11px] text-[#8A797F] flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-[#9F723B] shrink-0" />
            <span>Authorized administrator access only.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
