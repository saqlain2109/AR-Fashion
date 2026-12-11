'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  KeyRound,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Smartphone,
  Eye,
  EyeOff,
  ShieldAlert,
  UserCog,
} from 'lucide-react';

export default function AdminSecurityPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');

  // Profile (Name & Login Email) state
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password Reset state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // 2FA Setup state
  const [setupData, setSetupData] = useState(null); // { secret, qrCodeDataUrl }
  const [verifyCode, setVerifyCode] = useState('');
  const [processing2FA, setProcessing2FA] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // 2FA Disable state
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');

  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('ar_admin_token') : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  useEffect(() => {
    async function loadSecurityStatus() {
      try {
        const res = await fetch('/api/auth/2fa', {
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        const data = await res.json();
        if (data.success) {
          setTwoFactorEnabled(!!data.twoFactorEnabled);
          setAdminEmail(data.email || '');
          setProfileName(data.name || '');
          setProfileEmail(data.email || '');
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadSecurityStatus();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSavingProfile(true);
    try {
      const res = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          name: profileName.trim(),
          email: profileEmail.trim(),
          currentPassword: profilePassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile');
      }
      if (data.token && typeof window !== 'undefined') {
        localStorage.setItem('ar_admin_token', data.token);
      }
      setAdminEmail(data.user.email);
      setProfilePassword('');
      showToast('Admin name & login email updated!');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update password');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password changed successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleStart2FASetup = async () => {
    setError('');
    setProcessing2FA(true);
    try {
      const res = await fetch('/api/auth/2fa', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ action: 'setup' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to initialize 2FA setup');
      }
      setSetupData({ secret: data.secret, qrCodeDataUrl: data.qrCodeDataUrl });
      setVerifyCode('');
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing2FA(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing2FA(true);
    try {
      const res = await fetch('/api/auth/2fa', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          action: 'verify',
          secret: setupData.secret,
          code: verifyCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Verification failed');
      }
      setTwoFactorEnabled(true);
      setSetupData(null);
      setVerifyCode('');
      showToast('Microsoft Authenticator 2FA is now ACTIVE!');
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing2FA(false);
    }
  };

  const handleDisable2FA = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing2FA(true);
    try {
      const res = await fetch('/api/auth/2fa', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          action: 'disable',
          password: disablePassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to disable 2FA');
      }
      setTwoFactorEnabled(false);
      setShowDisableModal(false);
      setDisablePassword('');
      showToast('Two-Factor Authentication disabled.');
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing2FA(false);
    }
  };

  const copySecret = () => {
    if (!setupData?.secret) return;
    navigator.clipboard?.writeText(setupData.secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 size={32} className="animate-spin text-emerald-600 mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-semibold">Loading security settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {toast && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <ShieldCheck size={24} className="text-emerald-600" />
            <span>Security, Password &amp; 2FA</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Protect your admin account ({adminEmail}) with a strong password and Microsoft Authenticator 2FA.
          </p>
        </div>

        <div className="px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold flex items-center gap-2">
          <Lock size={13} className="text-emerald-400" />
          <span>Secret Login URL:</span>
          <code className="text-emerald-300 font-mono font-bold">/adminarif</code>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs text-rose-700 font-semibold">
          <AlertCircle size={18} className="shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 0: Admin Profile (Full Name & Login Email) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
              <UserCog size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Admin Account Details (Name &amp; Login Email)</h2>
              <p className="text-[11px] text-slate-500">
                Change your display name or administrator login email / username
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Administrator Name"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Login Email / Username</label>
              <input
                type="email"
                required
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                placeholder="admin@adaaboutique.online"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Confirm Current Password</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  required
                  value={profilePassword}
                  onChange={(e) => setProfilePassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-colors disabled:opacity-60"
                >
                  {savingProfile ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  <span>Save</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Card 1: Two-Factor Authentication (Microsoft / Google Authenticator) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  twoFactorEnabled
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    : 'bg-amber-50 text-amber-600 border border-amber-200'
                }`}
              >
                <Smartphone size={20} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Two-Factor Authentication (2FA)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Microsoft Authenticator / Google Authenticator
                </p>
              </div>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                twoFactorEnabled
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {twoFactorEnabled ? 'Active' : 'Off'}
            </span>
          </div>

          {twoFactorEnabled ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-600" />
                  <span>2FA is protecting your admin account</span>
                </p>
                <p className="text-[11px] text-emerald-800">
                  Every login at <code className="font-mono font-bold">/adminarif</code> requires a fresh 6-digit code from your Microsoft Authenticator app.
                </p>
              </div>

              {!showDisableModal ? (
                <button
                  type="button"
                  onClick={() => setShowDisableModal(true)}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                >
                  Turn Off 2FA
                </button>
              ) : (
                <form onSubmit={handleDisable2FA} className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
                  <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                    <ShieldAlert size={15} />
                    <span>Confirm password to disable 2FA</span>
                  </p>
                  <input
                    type="password"
                    required
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full px-3.5 py-2 bg-white border border-rose-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={processing2FA}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
                    >
                      {processing2FA ? 'Disabling...' : 'Confirm Disable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDisableModal(false);
                        setDisablePassword('');
                      }}
                      className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : !setupData ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                When enabled, signing in will require both your password and a 6-digit one-time code from <strong>Microsoft Authenticator</strong> on your phone.
              </p>
              <button
                type="button"
                onClick={handleStart2FASetup}
                disabled={processing2FA}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {processing2FA ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <KeyRound size={16} />
                )}
                <span>Setup Microsoft Authenticator</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div className="text-xs text-slate-700 space-y-1">
                <p className="font-bold">1. Scan this QR Code in Microsoft Authenticator:</p>
                <p className="text-[11px] text-slate-500">
                  Open Microsoft Authenticator &rarr; Tap <strong>+</strong> &rarr; <strong>Other account (Google, Facebook, etc.)</strong> &rarr; Scan QR code.
                </p>
              </div>

              <div className="flex justify-center p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <img
                  src={setupData.qrCodeDataUrl}
                  alt="2FA QR Code"
                  className="w-44 h-44 rounded-lg"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Manual Secret Key</p>
                  <p className="text-xs font-mono font-bold text-slate-800 truncate">{setupData.secret}</p>
                </div>
                <button
                  type="button"
                  onClick={copySecret}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1 shrink-0"
                >
                  {copiedSecret ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  2. Enter 6-Digit Code from App to Activate:
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-mono font-bold tracking-[0.35em] focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={processing2FA || verifyCode.length !== 6}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold disabled:opacity-60"
                >
                  {processing2FA ? 'Activating...' : 'Verify & Activate 2FA'}
                </button>
                <button
                  type="button"
                  onClick={() => setSetupData(null)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Card 2: Change / Reset Admin Password */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
                <Lock size={20} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Change / Reset Password</h2>
                <p className="text-[11px] text-slate-500">Update your administrator login password</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((p) => !p)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
              <span>{showPasswords ? 'Hide' : 'Show'}</span>
            </button>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Current Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">New Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Confirm New Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {savingPassword ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={15} />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Active Security Protections Summary */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <ShieldCheck size={18} className="text-emerald-400" />
            <span>Active Platform Security Protections</span>
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
            Enforced
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/80 space-y-1">
            <p className="font-bold text-emerald-300">3-Attempt Freeze</p>
            <p className="text-[11px] text-slate-300">
              Account &amp; IP freeze for 15 mins after 3 wrong passwords or 2FA codes.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/80 space-y-1">
            <p className="font-bold text-emerald-300">Single Active Session</p>
            <p className="text-[11px] text-slate-300">
              Only 1 device can stay logged in at a time; new login signs out the old one.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/80 space-y-1">
            <p className="font-bold text-emerald-300">15-Min Idle Timeout</p>
            <p className="text-[11px] text-slate-300">
              Automatic logout on both browser &amp; server after 15 mins of inactivity.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/80 space-y-1">
            <p className="font-bold text-emerald-300">Hidden Admin Entry</p>
            <p className="text-[11px] text-slate-300">
              /admin returns 404 to strangers; only /adminarif opens the login portal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
