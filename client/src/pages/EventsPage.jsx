import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarPlus, LayoutGrid, Map as MapIcon, Search, Compass } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CITIES, INTEREST_CATEGORIES } from '../data/interests';
import EventCard from '../components/events/EventCard';
import EventMapView from '../components/events/EventMapView';

export default function EventsPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const initialCategory = params.get('category') || 'All';

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // 'list' | 'map'

  const [q, setQ] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState('All');
  const [date, setDate] = useState('all');
  const [price, setPrice] = useState('all');

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (category !== 'All') qs.set('category', category);
      if (city !== 'All') qs.set('city', city);
      if (date !== 'all') qs.set('date', date);
      if (price !== 'all') qs.set('price', price);

      const res = await api.get(`/events?${qs.toString()}`);
      setEvents(res.events || []);
    } finally {
      setLoading(false);
    }
  }, [q, category, city, date, price]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#2563EB]">
            <Compass className="w-3.5 h-3.5" />
            Real-World Gatherings
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141413]">
            Explore events & meetups
          </h1>
          <p className="text-sm text-[#57534E]">
            Public, welcoming meetups hosted by community members. Join a table, walk, or gig.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="inline-flex p-1 rounded-full bg-white border border-[#E7E4DC]">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                view === 'list' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView('map')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                view === 'map' ? 'bg-[#141413] text-white' : 'text-[#57534E]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Map
            </button>
          </div>

          <Link
            to={user ? '/create-event' : '/auth?mode=signup'}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#A3E635] text-[#141413] text-xs font-extrabold hover:bg-[#bef264] transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
            Host Meetup
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl border border-[#E7E4DC] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search events, venues, neighborhoods..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] text-sm focus:outline-none focus:border-[#6D28D9]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#6D28D9]"
          >
            <option value="All">All Categories</option>
            {INTEREST_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-[#6D28D9]"
          >
            <option value="All">All Cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#6D28D9]"
            >
              <option value="all">Any Date</option>
              <option value="week">Next 7 Days</option>
              <option value="weekend">This Weekend</option>
            </select>
            <select
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="flex-1 rounded-2xl bg-[#FAF8F5] border border-[#E7E4DC] px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#6D28D9]"
            >
              <option value="all">Free & Paid</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Only</option>
            </select>
          </div>
        </div>

        {user?.city && (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCity(city === user.city ? 'All' : user.city)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                city === user.city
                  ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                  : 'bg-[#FAF8F5] text-[#141413] border-[#E7E4DC]'
              }`}
            >
              Nearby in {user.city}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#57534E]">Loading events...</div>
      ) : view === 'map' ? (
        <EventMapView events={events} />
      ) : events.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E7E4DC] p-12 text-center space-y-2">
          <p className="font-display font-bold text-xl text-[#141413]">No events match those filters</p>
          <p className="text-sm text-[#57534E]">Try clearing a filter or host your own meetup!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((evt) => (
            <EventCard key={evt.id} event={evt} />
          ))}
        </div>
      )}
    </div>
  );
}
