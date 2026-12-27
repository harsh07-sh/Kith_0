import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, Camera, CheckCircle2, Settings, Users, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CITIES, INTEREST_CATEGORIES } from '../data/interests';

export default function CreateEventPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('create'); // 'create' | 'manage'
  const [communities, setCommunities] = useState([]);
  const [hostedEvents, setHostedEvents] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const defaultStart = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 16);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Photography',
    coverImage: '/images/hero-photowalk.jpg',
    venueName: '',
    neighborhood: '',
    city: user?.city || 'Bengaluru',
    startTime: defaultStart,
    maxParticipants: 16,
    isPaid: false,
    priceInr: 250,
    communityId: '',
    visibility: 'PUBLIC',
  });

  const loadData = useCallback(async () => {
    try {
      const [comRes, evtRes] = await Promise.all([
        api.get('/communities'),
        api.get(`/events?hostId=${user.id}`),
      ]);
      setCommunities(comRes.communities || []);
      setHostedEvents(evtRes.events || []);
    } catch {
      // ignore
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, coverImage: res.url }));
      showToast('Cover image uploaded!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/events', {
        ...form,
        priceInr: form.isPaid ? Number(form.priceInr) : 0,
        communityId: form.communityId || null,
      });
      showToast('Meetup published! Event group chat created automatically.');
      navigate(`/events/${res.event.id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEvent = async (eventId) => {
    try {
      await api.patch(`/events/${eventId}`, { status: 'CANCELLED' });
      showToast('Event marked as cancelled.');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141413]">
            Host & manage meetups
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Bring people together at public cafes, parks, studios, or turfs.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-full bg-white border border-[#E7E4DC]">
          <button
            type="button"
            onClick={() => setTab('create')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold ${
              tab === 'create' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
            }`}
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Create Meetup
          </button>
          <button
            type="button"
            onClick={() => setTab('manage')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold ${
              tab === 'manage' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Host Dashboard ({hostedEvents.length})
          </button>
        </div>
      </div>

      {tab === 'create' ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[2rem] border border-[#E7E4DC] p-6 sm:p-9 space-y-6 shadow-xs"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 space-y-3">
              <img
                src={form.coverImage}
                alt="Event preview"
                className="w-full aspect-[16/10] object-cover rounded-2xl border border-[#E7E4DC]"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F2EFE9] hover:bg-[#E7E4DC] text-xs font-bold cursor-pointer">
                <Camera className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Cover Photo'}
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
              </label>
              <div className="flex gap-2">
                {['/images/hero-photowalk.jpg', '/images/hero-cafe.jpg', '/images/hero-concert.jpg', '/images/hero-adventure.jpg'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm({ ...form, coverImage: preset })}
                      className={`w-12 h-9 rounded-lg overflow-hidden border-2 ${
                        form.coverImage === preset ? 'border-[#6D28D9]' : 'border-transparent'
                      }`}
                    >
                      <img src={preset} alt="Preset" className="w-full h-full object-cover" />
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Saturday Morning Sketch & Filter Coffee"
                  className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
                  >
                    {INTEREST_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={15}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Share the plan, meeting point, what to bring, and why solo attendees will feel right at home..."
                  className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm focus:outline-none focus:border-[#6D28D9]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F2EFE9]">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Public Venue Name
              </label>
              <input
                type="text"
                required
                value={form.venueName}
                onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                placeholder="e.g. Third Wave Coffee, 12th Main"
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Neighborhood
              </label>
              <input
                type="text"
                required
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                placeholder="e.g. Indiranagar"
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                City
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Max Participants
              </label>
              <input
                type="number"
                min={2}
                max={200}
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: Number(e.target.value) })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Community Association
              </label>
              <select
                value={form.communityId}
                onChange={(e) => setForm({ ...form, communityId: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
              >
                <option value="">Independent Meetup</option>
                {communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                Visibility
              </label>
              <select
                value={form.visibility}
                onChange={(e) => setForm({ ...form, visibility: e.target.value })}
                className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
              >
                <option value="PUBLIC">Public (Anyone on Kith)</option>
                <option value="COMMUNITY">Community Members</option>
                <option value="CONNECTIONS">Connections Only</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC]">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPaid}
                onChange={(e) => setForm({ ...form, isPaid: e.target.checked })}
                className="accent-[#6D28D9] w-4 h-4"
              />
              <span className="text-sm font-bold text-[#141413]">
                Paid Event / Shared Venue Pass (Razorpay INR)
              </span>
            </label>
            {form.isPaid && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">₹</span>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  value={form.priceInr}
                  onChange={(e) => setForm({ ...form, priceInr: Number(e.target.value) })}
                  className="w-28 rounded-xl border border-[#E7E4DC] bg-white px-3 py-1.5 text-sm font-bold"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3.5 rounded-full bg-[#141413] text-white text-sm font-bold hover:bg-[#6D28D9] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Publishing Meetup...' : 'Publish Meetup'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {hostedEvents.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E7E4DC] p-10 text-center space-y-3">
              <p className="font-display text-xl font-bold">You haven&apos;t hosted a meetup yet</p>
              <button
                type="button"
                onClick={() => setTab('create')}
                className="px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold"
              >
                Host your first meetup
              </button>
            </div>
          ) : (
            hostedEvents.map((evt) => (
              <div
                key={evt.id}
                className="bg-white rounded-3xl border border-[#E7E4DC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img src={evt.coverImage} alt={evt.title} className="w-20 h-16 rounded-2xl object-cover shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-lg text-[#141413]">{evt.title}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          evt.status === 'ACTIVE'
                            ? 'bg-[#ECFCCB] text-[#3F6212]'
                            : 'bg-rose-50 text-rose-600'
                        }`}
                      >
                        {evt.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      {new Date(evt.startTime).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      · {evt.venueName}
                    </p>
                    <p className="text-xs font-semibold text-[#6D28D9] mt-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {evt.attendeeCount}/{evt.maxParticipants} RSVPs
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/events/${evt.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E7E4DC] text-xs font-bold hover:bg-[#FAF8F5]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    View
                  </Link>
                  {evt.status === 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => handleCancelEvent(evt.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Event
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
