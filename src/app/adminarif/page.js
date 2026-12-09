'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { DEFAULT_BRAND_NAME, DEFAULT_LOGO_PATH } from '@/lib/seo';
import BrandWordmark from '@/components/ui/BrandWordmark';

export default function SecretAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 2FA state
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [totpCode, setTotpCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');
    if (reason === 'timeout') {
      setNotice('Your session timed out after 15 minutes of inactivity. Please sign in again.');
    } else if (reason === 'session_replaced') {
      setNotice('You were signed out because this admin account logged in from another device or browser.');
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = requires2FA
        ? { tempToken, totpCode: totpCode.trim() }
        : { email: email.trim(), password };

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      // If 2FA is enabled on this account, switch to Step 2
      if (data.requires2FA && data.tempToken) {
        setTempToken(data.tempToken);
        setRequires2FA(true);
        setLoading(false);
        return;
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
            {requires2FA ? 'Two-Factor Verification' : 'Store Management Portal'}
          </p>
        </div>

        {/* Session timeout / single-session notice */}
        {notice && !error && (
          <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold rounded-xl flex items-center gap-2.5">
            <ShieldCheck size={16} className="shrink-0 text-amber-600" />
            <span>{notice}</span>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {!requires2FA ? (
          /* Step 1: Email & Password Form */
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
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A797F] hover:text-[#22161A] p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 btn-berry font-bold rounded-full text-sm transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        ) : (
          /* Step 2: Microsoft / Google Authenticator 6-Digit Code */
          <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FDF2F6] border border-[#F3D5E1] text-center space-y-1.5">
              <KeyRound size={24} className="mx-auto text-[#B01453]" />
              <p className="text-xs font-bold text-[#22161A]">
                Authenticator Verification Required
              </p>
              <p className="text-[11px] text-[#5C4D52]">
                Open <strong>Microsoft Authenticator</strong> (or your authenticator app) and enter the 6-digit code for Adaa Boutique.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#3A2B30]">6-Digit Authenticator Code</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                autoFocus
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-3 bg-[#FCF9F7] border border-[#DFCFD4] rounded-xl text-center text-xl font-mono font-bold tracking-[0.4em] text-[#22161A] placeholder:text-[#C9B9BF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B01453]/30 focus:border-[#B01453]"
              />
            </div>

            <button
              type="submit"
              disabled={loading || totpCode.length !== 6}
              className="w-full py-3 btn-berry font-bold rounded-full text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Verify &amp; Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setRequires2FA(false);
                setTempToken('');
                setTotpCode('');
                setError('');
              }}
              className="w-full py-2 text-xs font-semibold text-[#5C4D52] hover:text-[#22161A] flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={14} />
              <span>Back to Email &amp; Password</span>
            </button>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-[#EDE2E5] flex items-center justify-center gap-2 text-[11px] text-[#8A797F] font-medium">
          <ShieldCheck size={14} className="text-[#9F723B]" />
          <span>Protected by Encrypted JWT &amp; 2FA</span>
        </div>
      </div>
    </div>
  );
}
