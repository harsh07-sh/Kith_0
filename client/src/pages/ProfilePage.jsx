import { useEffect, useState } from 'react';
import { BadgeCheck, Camera, Lock, Phone, Save, ShieldCheck, Unlock } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ACTIVITY_OPTIONS, CITIES, INTEREST_CATEGORIES, SOCIAL_PREFERENCES } from '../data/interests';
import Avatar from '../components/common/Avatar';
import SafetyGuidelinesModal from '../components/common/SafetyGuidelinesModal';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user.name || '',
    avatarUrl: user.avatarUrl || '',
    age: user.age || 25,
    city: user.city || 'Bengaluru',
    neighborhood: user.neighborhood || '',
    bio: user.bio || '',
    interests: user.interests || [],
    preferredActivities: user.preferredActivities || [],
    socialPreference: user.socialPreference || SOCIAL_PREFERENCES[1],
    profileVisibility: user.profileVisibility || 'PUBLIC',
    showOnlineStatus: user.showOnlineStatus ?? true,
    locationPrivacy: user.locationPrivacy || 'NEIGHBORHOOD',
  });

  const [phoneInput, setPhoneInput] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [demoEmailCode, setDemoEmailCode] = useState('');
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/safety/blocks')
      .then((res) => setBlockedUsers(res.blockedUsers || []))
      .catch(() => {});
  }, []);

  const toggleArr = (key, val) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/users/me', form);
      setUser(res.user);
      showToast('Profile & privacy settings saved!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, avatarUrl: res.url }));
      showToast('Photo uploaded! Click Save Changes to update.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleVerifyPhone = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/users/me/verify-phone', { phone: phoneInput });
      setUser(res.user);
      setPhoneInput('');
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRequestEmailCode = async () => {
    try {
      const res = await api.post('/auth/resend-verification');
      setDemoEmailCode(res.demoVerificationCode);
      showToast(`Demo code: ${res.demoVerificationCode}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/verify-email', { code: verifyCode });
      setUser(res.user);
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUnblock = async (id) => {
    try {
      await api.delete(`/safety/blocks/${id}`);
      setBlockedUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('User unblocked');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141413]">
            Your profile & privacy
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Control how you appear, verify your badges, and manage safety settings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSafetyOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#ECFCCB] text-[#3F6212] text-xs font-bold self-start"
        >
          <ShieldCheck className="w-4 h-4" />
          Safe Meetup Guidelines
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Profile Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E7E4DC] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <Avatar src={form.avatarUrl} name={form.name} size="xl" isOnline={form.showOnlineStatus} />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-lg">{form.name}</span>
                {user.isEmailVerified && <BadgeCheck className="w-4 h-4 text-[#2563EB]" />}
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F2EFE9] text-xs font-bold cursor-pointer hover:bg-[#E7E4DC]">
                <Camera className="w-3.5 h-3.5" />
                Change Photo
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                City
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-2.5 text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                General Neighborhood
              </label>
              <input
                type="text"
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Social Preference
              </label>
              <select
                value={form.socialPreference}
                onChange={(e) => setForm({ ...form, socialPreference: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-2.5 text-sm"
              >
                {SOCIAL_PREFERENCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
              Bio
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
              Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_CATEGORIES.map((i) => {
                const active = form.interests.includes(i.id);
                return (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => toggleArr('interests', i.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      active
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-[#FAF8F5] text-[#57534E] border-[#E7E4DC]'
                    }`}
                  >
                    {i.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
              Preferred Activities
            </label>
            <div className="flex flex-wrap gap-2">
              {ACTIVITY_OPTIONS.map((a) => {
                const active = form.preferredActivities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleArr('preferredActivities', a)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      active
                        ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                        : 'bg-[#FAF8F5] text-[#57534E] border-[#E7E4DC]'
                    }`}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9]"
          >
            <Save className="w-4 h-4 text-[#A3E635]" />
            {saving ? 'Saving...' : 'Save Profile & Privacy'}
          </button>
        </div>

        {/* Right Privacy & Safety Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Privacy Controls */}
          <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#141413] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#6D28D9]" />
              Privacy Controls
            </h2>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1.5">
                Who can discover your profile
              </label>
              <select
                value={form.profileVisibility}
                onChange={(e) => setForm({ ...form, profileVisibility: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-semibold"
              >
                <option value="PUBLIC">Public (People Discovery & Events)</option>
                <option value="CONNECTIONS">Connections Only</option>
                <option value="EVENTS_ONLY">Event Attendees Only (Hidden from Discovery)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1.5">
                Location Privacy (Exact address never exposed)
              </label>
              <select
                value={form.locationPrivacy}
                onChange={(e) => setForm({ ...form, locationPrivacy: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-semibold"
              >
                <option value="NEIGHBORHOOD">Show General Neighborhood + City</option>
                <option value="CITY_ONLY">Show City Only (Hide Neighborhood)</option>
              </select>
            </div>

            <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] cursor-pointer">
              <span className="text-xs font-bold text-[#141413]">Show online status in chat</span>
              <input
                type="checkbox"
                checked={form.showOnlineStatus}
                onChange={(e) => setForm({ ...form, showOnlineStatus: e.target.checked })}
                className="accent-[#6D28D9] w-4 h-4"
              />
            </label>
          </div>

          {/* Trust & Verification Badges */}
          <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#141413]">Verification Badges</h2>

            <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Email Verification</span>
                {user.isEmailVerified ? (
                  <span className="text-[11px] font-bold text-[#3F6212] bg-[#ECFCCB] px-2.5 py-0.5 rounded-full">
                    Verified ✓
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestEmailCode}
                    className="text-xs font-bold text-[#6D28D9] hover:underline"
                  >
                    Get Code
                  </button>
                )}
              </div>
              {!user.isEmailVerified && (
                <div className="space-y-2 pt-1">
                  {demoEmailCode && (
                    <p className="text-[11px] text-[#6D28D9] font-mono">Code: {demoEmailCode}</p>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value)}
                      placeholder="6-digit code"
                      className="flex-1 rounded-xl border border-[#E7E4DC] bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyEmail}
                      className="px-3 py-1.5 rounded-xl bg-[#141413] text-white text-xs font-bold"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#6D28D9]" />
                  Optional Phone Verification
                </span>
                {user.isPhoneVerified && (
                  <span className="text-[11px] font-bold text-[#3F6212] bg-[#ECFCCB] px-2.5 py-0.5 rounded-full">
                    •••• {user.phoneLast4}
                  </span>
                )}
              </div>
              {!user.isPhoneVerified && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="flex-1 rounded-xl border border-[#E7E4DC] bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyPhone}
                    className="px-3 py-1.5 rounded-xl bg-[#141413] text-white text-xs font-bold"
                  >
                    Verify
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Blocked Users */}
          <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 space-y-3">
            <h2 className="font-display font-bold text-base text-[#141413]">
              Blocked Users ({blockedUsers.length})
            </h2>
            {blockedUsers.length === 0 ? (
              <p className="text-xs text-[#57534E]">You haven&apos;t blocked anyone.</p>
            ) : (
              <div className="space-y-2">
                {blockedUsers.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF8F5]">
                    <span className="text-xs font-bold">{b.name}</span>
                    <button
                      type="button"
                      onClick={() => handleUnblock(b.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#6D28D9] hover:underline"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>

      <SafetyGuidelinesModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />
    </div>
  );
}
