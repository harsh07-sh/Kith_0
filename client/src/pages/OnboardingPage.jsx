import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Camera, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  ACTIVITY_OPTIONS,
  CITIES,
  INTEREST_CATEGORIES,
  SOCIAL_PREFERENCES,
} from '../data/interests';
import Avatar from '../components/common/Avatar';

export default function OnboardingPage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    avatarUrl: user?.avatarUrl || '',
    age: user?.age || 24,
    city: user?.city || 'Bengaluru',
    neighborhood: user?.neighborhood || '',
    bio: user?.bio || '',
    interests: user?.interests?.length ? user.interests : ['Photography', 'Food Exploration', 'Music'],
    preferredActivities: user?.preferredActivities?.length
      ? user.preferredActivities
      : ['Cafe hangouts', 'Photo walks'],
    socialPreference: user?.socialPreference || SOCIAL_PREFERENCES[1],
  });

  const toggleItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, avatarUrl: res.url }));
      showToast('Profile photo uploaded!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const nextStep = () => {
    if (step === 1) {
      if (!form.name.trim()) return showToast('Please enter your name', 'error');
      if (Number(form.age) < 18) return showToast('You must be 18 or older to join Kith.', 'error');
      if (!form.city.trim()) return showToast('Please select your city', 'error');
    }
    if (step === 2) {
      if (form.bio.trim().length < 10) {
        return showToast('Write a quick 1-2 line intro (at least 10 characters)', 'error');
      }
    }
    if (step === 3) {
      if (form.interests.length < 3) {
        return showToast('Pick at least 3 interests so we can introduce your crowd!', 'error');
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleComplete = async () => {
    if (form.preferredActivities.length < 1) {
      return showToast('Select at least 1 preferred activity.', 'error');
    }
    setSaving(true);
    try {
      const res = await api.post('/auth/onboarding', form);
      setUser(res.user);
      showToast('You’re all set! Welcome to Kith.');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#FAF8F5] bg-paper-dots py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Progress Header */}
        <div className="mb-8 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#57534E]">
            <span>Step {step} of 4 · Personalize your Kith</span>
            <span>{step * 25}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#E7E4DC] overflow-hidden">
            <motion.div
              className="h-full bg-[#6D28D9] rounded-full"
              animate={{ width: `${step * 25}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-[#E7E4DC] p-6 sm:p-10 shadow-sm">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="s1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413]">
                    First, say hello to your city.
                  </h1>
                  <p className="text-sm text-[#57534E] mt-1">
                    Adults 18+ only. Your exact home address is never stored or shared.
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <Avatar src={form.avatarUrl} name={form.name || 'You'} size="xl" />
                  <div className="space-y-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F2EFE9] hover:bg-[#E7E4DC] text-xs font-bold text-[#141413] cursor-pointer transition-colors">
                      <Camera className="w-4 h-4" />
                      {uploading ? 'Uploading...' : 'Upload Profile Picture'}
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                    </label>
                    <p className="text-[11px] text-[#57534E]">Friendly portrait helps others recognize you at meetups.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                      Age (18+)
                    </label>
                    <input
                      type="number"
                      min={18}
                      max={100}
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                      City
                    </label>
                    <select
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                      General Area / Neighborhood (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.neighborhood}
                      onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                      placeholder="e.g. Indiranagar, Bandra West"
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="s2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413]">
                    What’s your weekend energy?
                  </h1>
                  <p className="text-sm text-[#57534E] mt-1">
                    Share a short bio and how you prefer to hang out.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Short Bio
                  </label>
                  <textarea
                    rows={4}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="e.g. Designer new to Bengaluru, looking for film photowalks, specialty coffee spots, and Sunday board games..."
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2.5">
                    Social Preference
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SOCIAL_PREFERENCES.map((pref) => {
                      const active = form.socialPreference === pref;
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => setForm({ ...form, socialPreference: pref })}
                          className={`px-4 py-3 rounded-2xl text-left text-xs font-bold border transition-all ${
                            active
                              ? 'bg-[#141413] text-white border-[#141413]'
                              : 'bg-[#FAF8F5] text-[#141413] border-[#E7E4DC] hover:border-[#141413]/40'
                          }`}
                        >
                          {pref}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="s3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413]">
                      Pick your core interests.
                    </h1>
                    <p className="text-sm text-[#57534E] mt-1">Choose at least 3 to unlock tailored people & meetups.</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                    {form.interests.length} chosen
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {INTEREST_CATEGORIES.map((item) => {
                    const active = form.interests.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem('interests', item.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                          active
                            ? 'border-[#141413] bg-[#ECFCCB] shadow-xs'
                            : 'border-[#E7E4DC] bg-[#FAF8F5] hover:border-[#141413]/40'
                        }`}
                      >
                        <span className="text-xs font-bold text-[#141413]">{item.label}</span>
                        {active && <Check className="w-4 h-4 text-[#3F6212] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="s4"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413]">
                    What would you love to do this month?
                  </h1>
                  <p className="text-sm text-[#57534E] mt-1">Select activities you’d happily show up for.</p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {ACTIVITY_OPTIONS.map((act) => {
                    const active = form.preferredActivities.includes(act);
                    return (
                      <button
                        key={act}
                        type="button"
                        onClick={() => toggleItem('preferredActivities', act)}
                        className={`px-4 py-2.5 rounded-full text-xs font-bold border transition-all ${
                          active
                            ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                            : 'bg-[#FAF8F5] text-[#141413] border-[#E7E4DC] hover:border-[#141413]/40'
                        }`}
                      >
                        {act}
                      </button>
                    );
                  })}
                </div>

                <div className="p-5 rounded-2xl bg-[#ECFCCB]/60 border border-[#A3E635]/50 flex gap-3.5">
                  <ShieldCheck className="w-6 h-6 text-[#3F6212] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#141413] leading-relaxed">
                    <p className="font-bold">The Kith Friendship Pledge</p>
                    <p className="text-[#3F6212] mt-1">
                      Kith is strictly for platonic friendships, shared hobbies, and public real-world meetups. Treat everyone with warmth and respect.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Navigation */}
          <div className="mt-8 pt-6 border-t border-[#F2EFE9] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold text-[#57534E] hover:bg-[#F2EFE9] disabled:opacity-30"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
              >
                Continue
                <ArrowRight className="w-4 h-4 text-[#A3E635]" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleComplete}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6D28D9] text-white text-xs font-bold hover:bg-[#5B21B6] transition-colors shadow-md"
              >
                <Sparkles className="w-4 h-4 text-[#A3E635]" />
                {saving ? 'Saving Profile...' : 'Enter Kith Dashboard'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
