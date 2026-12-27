import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, Compass, MapPin, Sparkles, Users, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import EventCard from '../components/events/EventCard';
import PersonCard from '../components/people/PersonCard';
import PersonDetailModal from '../components/people/PersonDetailModal';
import ReportBlockModal from '../components/safety/ReportBlockModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);

  const loadDashboard = async () => {
    try {
      const res = await api.get('/users/dashboard');
      setData(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async (person, note = '') => {
    try {
      await api.post('/connections', { targetUserId: person.id, note });
      showToast(`Connection request sent to ${person.name}!`);
      loadDashboard();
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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm font-semibold text-[#57534E]">
        Curating your personalized Kith feed...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Welcome Banner */}
      <section className="bg-[#141413] text-white rounded-[2rem] p-7 sm:p-10 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#6D28D9]/40 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#A3E635] text-xs font-bold">
              <MapPin className="w-3.5 h-3.5" />
              {user.city} · {(user.interests || []).slice(0, 3).join(' · ')}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
              Hey {user.name.split(' ')[0]}, ready to get out there?
            </h1>
            <p className="text-sm text-white/75">
              We picked nearby people, upcoming meetups, and communities matching your interests in {user.city}.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/create-event"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#A3E635] text-[#141413] text-xs font-extrabold hover:bg-[#bef264] transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              Host a Meetup
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 text-white text-xs font-bold hover:bg-white/20 transition-colors"
            >
              <Compass className="w-4 h-4" />
              Explore Events
            </Link>
          </div>
        </div>
      </section>

      {/* Recommended People */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Personalized Recommendations
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413] mt-0.5">
              People who share your vibe
            </h2>
          </div>
          <Link to="/discover" className="text-xs font-bold text-[#6D28D9] hover:underline flex items-center gap-1">
            See all people <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(data?.recommendedPeople || []).slice(0, 3).map((person) => (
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
      </section>

      {/* Upcoming & Nearby Activities */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              On Your Radar
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141413] mt-0.5">
              Upcoming events & nearby activities
            </h2>
          </div>
          <Link to="/events" className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1">
            Browse map & calendar <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(data?.upcomingEvents || []).slice(0, 3).map((evt) => (
            <EventCard key={evt.id} event={evt} />
          ))}
        </div>
      </section>

      {/* Recently Joined & Suggested Communities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-[#141413]">
            Recently joined groups
          </h2>
          {data?.recentlyJoinedGroups?.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E7E4DC] p-6 text-sm text-[#57534E]">
              You haven&apos;t joined a community yet. Explore suggested crowds to start chatting!
            </div>
          ) : (
            <div className="space-y-3">
              {data?.recentlyJoinedGroups?.map((com) => (
                <Link
                  key={com.id}
                  to={`/communities/${com.id}`}
                  className="flex items-center gap-4 bg-white rounded-2xl border border-[#E7E4DC] p-3.5 hover:border-[#141413]/40 transition-colors"
                >
                  <img
                    src={com.coverImage}
                    alt={com.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-base text-[#141413] truncate">{com.name}</p>
                    <p className="text-xs text-[#57534E]">{com.category} · {com.memberCount} members</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#57534E] shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-extrabold text-[#141413]">
              Suggested communities
            </h2>
            <Link to="/communities" className="text-xs font-bold text-[#6D28D9] hover:underline">
              Explore all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(data?.suggestedCommunities || []).map((com) => (
              <Link
                key={com.id}
                to={`/communities/${com.id}`}
                className="bg-white rounded-3xl border border-[#E7E4DC] overflow-hidden hover:shadow-md transition-all"
              >
                <img src={com.coverImage} alt={com.name} className="w-full h-28 object-cover" />
                <div className="p-4">
                  <span className="text-[11px] font-bold text-[#6D28D9]">{com.category}</span>
                  <h3 className="font-display font-bold text-base text-[#141413] mt-0.5">{com.name}</h3>
                  <p className="text-xs text-[#57534E] mt-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {com.memberCount} members · {com.city}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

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
        onBlocked={loadDashboard}
      />
    </div>
  );
}
