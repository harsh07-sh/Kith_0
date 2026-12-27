import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Search, Users, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CITIES, INTEREST_CATEGORIES } from '../data/interests';

export default function CommunitiesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Photography',
    city: user?.city || 'Bengaluru',
    description: '',
    coverImage: '/images/hero-adventure.jpg',
  });
  const [creating, setCreating] = useState(false);

  const loadCommunities = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (category !== 'All') qs.set('category', category);
      if (q) qs.set('q', q);
      const res = await api.get(`/communities?${qs.toString()}`);
      setCommunities(res.communities || []);
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  useEffect(() => {
    loadCommunities();
  }, [loadCommunities]);

  const handleToggleJoin = async (com) => {
    if (!user) {
      navigate(`/auth?mode=login&next=/communities/${com.id}`);
      return;
    }
    try {
      if (com.isMember) {
        await api.delete(`/communities/${com.id}/leave`);
        showToast(`Left ${com.name}`);
      } else {
        await api.post(`/communities/${com.id}/join`);
        showToast(`Joined ${com.name}!`);
      }
      loadCommunities();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/communities', form);
      showToast(`${res.community.name} created!`);
      setCreateOpen(false);
      navigate(`/communities/${res.community.id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
            <Users className="w-3.5 h-3.5" />
            Interest Groups & Local Clubs
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
            Find your kind of crowd
          </h1>
          <p className="text-sm text-[#57534E]">
            Join local communities, share updates and photos, and plan recurring group meetups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) return navigate('/auth?mode=signup');
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors self-start"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" />
          Create Community
        </button>
      </div>

      {/* Category Pills & Search */}
      <div className="bg-white rounded-3xl border border-[#E7E4DC] p-4 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search communities..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] text-sm focus:outline-none focus:border-[#6D28D9]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...INTEREST_CATEGORIES.map((i) => i.id)].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                category === cat
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-[#FAF8F5] text-[#57534E] border-[#E7E4DC] hover:text-[#141413]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#57534E]">Loading communities...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {communities.map((com) => (
            <div
              key={com.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#E7E4DC] shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <Link to={`/communities/${com.id}`} className="relative aspect-[16/9] block overflow-hidden">
                <img src={com.coverImage} alt={com.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#141413] text-xs font-bold">
                  {com.category}
                </span>
              </Link>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <Link to={`/communities/${com.id}`}>
                    <h3 className="font-display text-xl font-bold text-[#141413] hover:text-[#6D28D9] transition-colors">
                      {com.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-[#57534E] mt-1.5 line-clamp-2 leading-relaxed">
                    {com.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F2EFE9] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#6D28D9]" />
                    {com.memberCount.toLocaleString()} · {com.city}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleJoin(com)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                        com.isMember
                          ? 'bg-[#ECFCCB] text-[#3F6212]'
                          : 'bg-[#141413] text-white hover:bg-[#6D28D9]'
                      }`}
                    >
                      {com.isMember ? 'Joined' : 'Join'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Community Modal */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white rounded-3xl border border-[#E7E4DC] max-w-lg w-full p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl font-extrabold text-[#141413]">
                  Start a Community
                </h2>
                <button onClick={() => setCreateOpen(false)} className="p-2 rounded-full hover:bg-[#F2EFE9]">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Community Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Koramangala Silent Book Club"
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-3 py-3 text-sm"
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
                      City
                    </label>
                    <select
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-3 py-3 text-sm"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={15}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="What brings your group together?"
                    className="w-full rounded-2xl border border-[#E7E4DC] bg-[#FAF8F5] px-4 py-3 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="px-4 py-2.5 rounded-full text-xs font-bold text-[#57534E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9]"
                  >
                    {creating ? 'Creating...' : 'Create Community'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
