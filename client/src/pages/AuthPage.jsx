import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, KeyRound, Mail, Shield, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export default function AuthPage() {
  const [params] = useSearchParams();
  const initialMode = params.get('mode') === 'signup' ? 'signup' : 'login';
  const nextPath = params.get('next') || '/dashboard';

  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'verify' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  const [resetStep, setResetStep] = useState(1);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, signup, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        showToast(`Welcome back, ${u.name.split(' ')[0]}!`);
        navigate(u.onboardingCompleted ? nextPath : '/onboarding');
      } else if (mode === 'signup') {
        const res = await signup(name, email, password);
        setDemoCodeHint(res.demoVerificationCode || '');
        setMode('verify');
        showToast('Account created! Enter the verification code to verify your email.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/verify-email', { code: verifyCode });
      await refreshUser();
      showToast('Email verified! Let’s personalize your profile.');
      navigate('/onboarding');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (resetStep === 1) {
        const res = await api.post('/auth/forgot-password', { email });
        if (res.demoResetCode) {
          setDemoCodeHint(res.demoResetCode);
          showToast(`Demo reset code: ${res.demoResetCode}`, 'info');
        } else {
          showToast(res.message, 'info');
        }
        setResetStep(2);
      } else {
        await api.post('/auth/reset-password', {
          email,
          code: resetCode,
          newPassword,
        });
        showToast('Password updated! Sign in with your new password.');
        setMode('login');
        setResetStep(1);
        setDemoCodeHint('');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPass) => {
    setLoading(true);
    try {
      const u = await login(demoEmail, demoPass);
      showToast(`Signed in as ${u.name}`);
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#FAF8F5] bg-paper-dots py-12 px-4 flex items-center justify-center">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Editorial Panel */}
        <div className="lg:col-span-5 bg-[#141413] text-white rounded-[2rem] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#6D28D9]/40 blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#A3E635] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Real-life friendships
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              Step into a community that shows up.
            </h1>
            <p className="text-sm text-white/75 leading-relaxed">
              Verified profiles, public meetup venues, and zero dating-app noise. Built strictly for discovering friends and local activities.
            </p>
          </div>

          <div className="relative z-10 mt-10 space-y-3 pt-6 border-t border-white/15">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/50">
              Instant Demo Accounts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('arjun@kith.social', 'Demo@1234')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-[#A3E635]" />
                  <div>
                    <p className="text-xs font-bold">Arjun Mehta (Member)</p>
                    <p className="text-[11px] text-white/60">arjun@kith.social</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/60" />
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin('admin@kith.social', 'Admin@1234')}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#6D28D9]/35 hover:bg-[#6D28D9]/55 border border-[#7C3AED]/40 text-left transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-[#A3E635]" />
                  <div>
                    <p className="text-xs font-bold">Sana Verma (Admin Moderator)</p>
                    <p className="text-[11px] text-white/70">admin@kith.social</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/70" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Interactive Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 bg-white rounded-[2rem] border border-[#E7E4DC] p-7 sm:p-10 shadow-sm"
        >
          {(mode === 'login' || mode === 'signup') && (
            <>
              <div className="flex items-center gap-2 p-1 rounded-full bg-[#F2EFE9] w-fit mb-8">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                    mode === 'login' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                    mode === 'signup' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413] mb-2">
                {mode === 'login' ? 'Welcome back' : 'Join the Kith community'}
              </h2>
              <p className="text-sm text-[#57534E] mb-7">
                {mode === 'login'
                  ? 'Sign in to check your upcoming meetups, communities, and chats.'
                  : 'Create your account in 30 seconds, verify your email, and find your crowd.'}
              </p>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E]">
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setResetStep(1);
                          setDemoCodeHint('');
                        }}
                        className="text-xs font-semibold text-[#6D28D9] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3.5 rounded-full bg-[#141413] text-white font-bold text-sm hover:bg-[#6D28D9] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account & Continue'}
                  <ArrowRight className="w-4 h-4 text-[#A3E635]" />
                </button>
              </form>
            </>
          )}

          {mode === 'verify' && (
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#141413]">
                  Verify your email
                </h2>
                <p className="text-sm text-[#57534E] mt-1">
                  To keep Kith safe and authentic, every member verifies their email before joining meetups.
                </p>
              </div>

              {demoCodeHint && (
                <div className="p-4 rounded-2xl bg-[#EDE9FE] border border-[#DDD6FE] text-xs text-[#6D28D9] font-semibold">
                  Demo Mode Email Code: <span className="font-mono text-sm font-extrabold">{demoCodeHint}</span>
                </div>
              )}

              <form onSubmit={handleVerifyEmail} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm font-mono tracking-widest focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-7 py-3 rounded-full bg-[#141413] text-white text-sm font-bold hover:bg-[#6D28D9] transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#A3E635]" />
                    Verify & Start Onboarding
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/onboarding')}
                    className="text-xs font-semibold text-[#57534E] hover:text-[#141413] underline"
                  >
                    Skip for now (verify later in Profile)
                  </button>
                </div>
              </form>
            </div>
          )}

          {mode === 'forgot' && (
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#141413]">
                  Reset your password
                </h2>
                <p className="text-sm text-[#57534E] mt-1">
                  {resetStep === 1
                    ? 'Enter your account email to receive a password reset code.'
                    : 'Enter the reset code and choose a new password.'}
                </p>
              </div>

              {demoCodeHint && (
                <div className="p-4 rounded-2xl bg-[#EDE9FE] border border-[#DDD6FE] text-xs text-[#6D28D9] font-semibold">
                  Demo Reset Code: <span className="font-mono text-sm font-extrabold">{demoCodeHint}</span>
                </div>
              )}

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                {resetStep === 2 && (
                  <>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                        Reset Code
                      </label>
                      <input
                        type="text"
                        required
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm font-mono uppercase focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-7 py-3 rounded-full bg-[#141413] text-white text-sm font-bold hover:bg-[#6D28D9] transition-colors"
                  >
                    {resetStep === 1 ? 'Send Reset Code' : 'Update Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-xs font-semibold text-[#57534E] hover:text-[#141413]"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
