import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Users } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ACTIVITY_OPTIONS, CITIES, INTEREST_CATEGORIES } from '../data/interests';
import PersonCard from '../components/people/PersonCard';
import PersonDetailModal from '../components/people/PersonDetailModal';
import ReportBlockModal from '../components/safety/ReportBlockModal';

export default function DiscoverPeoplePage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [interest, setInterest] = useState('All');
  const [city, setCity] = useState('All');
  const [activity, setActivity] = useState('All');

  const [selectedPerson, setSelectedPerson] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);

  const loadPeople = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (interest !== 'All') params.set('interest', interest);
      if (city !== 'All') params.set('city', city);
      if (activity !== 'All') params.set('activity', activity);

      const res = await api.get(`/users/discover?${params.toString()}`);
      setPeople(res.people || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [q, interest, city, activity, showToast]);

  useEffect(() => {
    loadPeople();
  }, [loadPeople]);

  const handleConnect = async (person, note = '') => {
    try {
      await api.post('/connections', { targetUserId: person.id, note });
      showToast(`Connection request sent to ${person.name}`);
      loadPeople();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMessage = async (person) => {
    try {
      const res = await api.post('/messages/conversations/direct', { targetUserId: person.id });
      navigate(`/messages?conversation=${res.conversation.id}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#6D28D9]">
            <Users className="w-3.5 h-3.5" />
            Community Discovery · Friendship First
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
            Find like-minded people
          </h1>
          <p className="text-sm text-[#57534E] max-w-2xl">
            Browse real profiles by shared hobbies, mutual communities, and preferred weekend activities. No swiping, no algorithms hiding real folks.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl border border-[#E7E4DC] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, bio, hobby..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] text-sm focus:outline-none focus:border-[#6D28D9]"
            />
          </div>

          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-[#6D28D9]"
          >
            <option value="All">All Interests</option>
            {INTEREST_CATEGORIES.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-[#6D28D9]"
          >
            <option value="All">All Cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-[#6D28D9]"
          >
            <option value="All">All Activities</option>
            {ACTIVITY_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {(q || interest !== 'All' || city !== 'All' || activity !== 'All') && (
          <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-xs">
            <span className="text-[#57534E] flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Showing {people.length} matching members
            </span>
            <button
              type="button"
              onClick={() => {
                setQ('');
                setInterest('All');
                setCity('All');
                setActivity('All');
              }}
              className="font-bold text-[#6D28D9] hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-[#57534E]">Finding people nearby...</div>
      ) : people.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E7E4DC] p-12 text-center space-y-2">
          <p className="font-display font-bold text-xl text-[#141413]">No matches for those filters yet</p>
          <p className="text-sm text-[#57534E]">Try widening your city or interest filter to discover more folks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {people.map((person) => (
            <PersonCard
              key={person.id}
              person={person}
              onConnect={handleConnect}
              onOpenDetail={setSelectedPerson}
              onMessage={handleMessage}
              onReport={setReportTarget}
            />
          ))}
        </div>
      )}

      <PersonDetailModal
        person={selectedPerson}
        open={Boolean(selectedPerson)}
        onClose={() => setSelectedPerson(null)}
        onConnect={handleConnect}
        onMessage={handleMessage}
        onReport={setReportTarget}
      />

      <ReportBlockModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetUser={reportTarget}
        onBlocked={loadPeople}
      />
    </div>
  );
}
